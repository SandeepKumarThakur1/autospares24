"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { assertRole, AuthError } from "@/server/auth/session";
import { normalizeCode } from "@/server/catalog";
import { detectImage, MAX_IMAGE_BYTES, MAX_IMAGES, newImageKey, storage, type StoredFile } from "@/server/storage";
import { productSchema } from "@/lib/validation";
import { slugify } from "@/data/vehicles";

export interface ProductFormState {
  error?: string;
  fields?: Record<string, string | undefined>;
}

const firstErrors = (fe: Record<string, string[] | undefined>) => Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]]));

/** Signed-in seller, or a readable error. Seller id ALWAYS comes from the session. */
async function currentSeller() {
  const user = await assertRole(["SELLER"]);
  if (!user.seller) throw new AuthError(403, "No store is linked to this account");
  return { ...user.seller, userId: user.id };
}

/**
 * Create or update a product (with photos and compatible vehicles).
 * Called from the seller product form.
 */
export async function saveProduct(_prev: ProductFormState | undefined, formData: FormData): Promise<ProductFormState> {
  let seller;
  try {
    seller = await currentSeller();
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Please sign in again" };
  }

  const parsed = productSchema.safeParse({
    ...Object.fromEntries(
      ["id", "title", "categoryId", "condition", "partNumber", "oemNumbers", "price", "stock", "warrantyMonths", "description", "donorYear", "mileageKm", "gearbox", "primary"].map(
        (k) => [k, formData.get(k) ?? undefined],
      ),
    ),
    variantIds: [...new Set(formData.getAll("variantIds").map(String))],
    keepImageIds: formData.getAll("keepImageIds").map(String),
  });
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: firstErrors(parsed.error.flatten().fieldErrors) };
  const d = parsed.data;

  // Referenced records must exist
  const [category, variantCount] = await Promise.all([
    prisma.category.findUnique({ where: { id: d.categoryId }, select: { id: true, parentId: true } }),
    prisma.vehicleVariant.count({ where: { id: { in: d.variantIds } } }),
  ]);
  if (!category || !category.parentId) return { fields: { categoryId: "Select a category from the list" } };
  if (variantCount !== d.variantIds.length) return { fields: { variantIds: "One of the selected vehicles no longer exists" } };

  // Editing: the product must belong to this seller
  const existing = d.id
    ? await prisma.product.findFirst({ where: { id: d.id, sellerId: seller.id }, include: { images: true, inventory: true } })
    : null;
  if (d.id && !existing) return { error: "Product not found in your store." };
  // Units held by unpaid orders can't be removed from stock
  const reserved = existing?.inventory?.reserved ?? 0;
  if (d.stock < reserved) return { fields: { stock: `${reserved} unit${reserved === 1 ? " is" : "s are"} reserved in unpaid orders — stock can't be lower than that` } };

  // Photos: validate real file content, then store
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const kept = existing ? existing.images.filter((img) => d.keepImageIds.includes(img.id)) : [];
  if (kept.length + files.length > MAX_IMAGES) return { error: `You can add up to ${MAX_IMAGES} photos.` };
  if (kept.length + files.length === 0) return { error: "Add at least one photo of the part." };

  const stored: StoredFile[] = [];
  try {
    for (const file of files) {
      if (file.size > MAX_IMAGE_BYTES) throw new Error(`"${file.name}" is larger than 5 MB.`);
      const buf = Buffer.from(await file.arrayBuffer());
      const kind = detectImage(buf);
      if (!kind) throw new Error(`"${file.name}" is not a JPG, PNG or WebP image.`);
      stored.push(await storage.put(newImageKey(seller.id, kind.ext), buf, kind.type));
    }
  } catch (e) {
    await Promise.all(stored.map((s) => storage.remove(s.key)));
    return { error: e instanceof Error ? e.message : "Upload failed" };
  }

  // Primary photo: "img:<id>" (existing) or "new:<index>" (uploaded now); default = first
  const order = [...kept.map((k) => ({ kind: "img" as const, id: k.id })), ...stored.map((s, i) => ({ kind: "new" as const, i, s }))];
  let primaryIndex = order.findIndex((o) => (o.kind === "img" ? `img:${o.id}` : `new:${o.i}`) === d.primary);
  if (primaryIndex < 0) primaryIndex = 0;

  const oemNumbers = (d.oemNumbers ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const partNumberNormalized = [d.partNumber ?? "", ...oemNumbers].map(normalizeCode).filter(Boolean).join(" ") || null;
  const data = {
    title: d.title,
    description: d.description ?? "",
    categoryId: d.categoryId,
    condition: d.condition,
    partNumber: d.partNumber || null,
    oemNumbers,
    partNumberNormalized,
    priceCents: d.price,
    warrantyMonths: d.warrantyMonths,
    donorVariantId: d.variantIds[0], // reference vehicle shown as "Removed from"
    donorYear: d.donorYear ?? null,
    donorMileageKm: d.mileageKm ?? null,
    donorGearbox: d.gearbox ? d.gearbox : null,
  };

  const removed = existing ? existing.images.filter((img) => !d.keepImageIds.includes(img.id)) : [];
  let productId: string;
  try {
    productId = await prisma.$transaction(async (tx) => {
      const product = existing
        ? await tx.product.update({ where: { id: existing.id }, data })
        : await tx.product.create({
            data: { ...data, sellerId: seller.id, status: "ACTIVE", slug: `${slugify(d.title).slice(0, 80)}-${randomBytes(3).toString("hex")}` },
          });

      await tx.inventory.upsert({ where: { productId: product.id }, update: { quantity: d.stock }, create: { productId: product.id, quantity: d.stock } });

      await tx.productVehicleCompatibility.deleteMany({ where: { productId: product.id } });
      await tx.productVehicleCompatibility.createMany({ data: d.variantIds.map((variantId) => ({ productId: product.id, variantId })) });

      if (removed.length) await tx.productImage.deleteMany({ where: { id: { in: removed.map((r) => r.id) }, productId: product.id } });
      for (const [position, o] of order.entries()) {
        const isPrimary = position === primaryIndex;
        if (o.kind === "img") await tx.productImage.update({ where: { id: o.id }, data: { position, isPrimary } });
        else await tx.productImage.create({ data: { productId: product.id, url: o.s.url, storageKey: o.s.key, position, isPrimary } });
      }

      await tx.auditLog.create({
        data: { actorId: seller.userId, action: existing ? "product.update" : "product.create", entityType: "Product", entityId: product.id, after: { title: d.title, priceCents: d.price, stock: d.stock } },
      });
      return product.id;
    });
  } catch (e) {
    await Promise.all(stored.map((s) => storage.remove(s.key)));
    console.error("saveProduct failed", e);
    return { error: "Could not save the product. Please try again." };
  }

  // Files of photos the seller removed are deleted only after the database change succeeded
  await Promise.all(removed.map((r) => storage.remove(r.storageKey)));

  revalidatePath("/seller/products");
  revalidatePath("/parts");
  redirect(`/seller/products?saved=${productId}`);
}

/** Delete a product. Products that were ever ordered are archived instead, so order history stays intact. */
export async function deleteProduct(formData: FormData) {
  const seller = await currentSeller();
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.findFirst({
    where: { id, sellerId: seller.id },
    include: { images: true, _count: { select: { orderItems: true } } },
  });
  if (!product) return;

  if (product._count.orderItems > 0) {
    await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
  } else {
    await prisma.product.delete({ where: { id } }); // images, inventory, compatibility cascade
    await Promise.all(product.images.map((img) => storage.remove(img.storageKey)));
  }
  revalidatePath("/seller/products");
  revalidatePath("/parts");
}

/** Hide / show a product without deleting it. */
export async function toggleProductStatus(formData: FormData) {
  const seller = await currentSeller();
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.findFirst({ where: { id, sellerId: seller.id }, select: { status: true } });
  if (!product || product.status === "ARCHIVED") return;
  await prisma.product.update({ where: { id }, data: { status: product.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" } });
  revalidatePath("/seller/products");
  revalidatePath("/parts");
}
