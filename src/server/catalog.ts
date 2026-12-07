import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type {
  Category, Product, ProductCondition, Seller, VehicleGeneration, VehicleMake, VehicleModel, VehicleSelection, VehicleVariant,
} from "@/data/types";

/**
 * Catalogue data-access layer — reads from PostgreSQL through Prisma.
 *
 * Every page and API route gets catalogue data only through these functions,
 * and they always return the plain domain types from src/data/types.ts.
 */

// ── Mappers: Prisma rows → domain types ─────────────

const sellerInclude = { profile: true } satisfies Prisma.SellerInclude;
type SellerRow = Prisma.SellerGetPayload<{ include: typeof sellerInclude }>;

function toSeller(s: SellerRow): Seller {
  return {
    id: s.id,
    storeName: s.storeName,
    slug: s.slug,
    city: s.profile?.city ?? "",
    country: s.profile?.country ?? "",
    rating: Number(s.ratingAvg),
    reviewCount: s.ratingCount,
    verified: s.status === "APPROVED",
    memberSince: s.createdAt.getFullYear(),
  };
}

const variantInclude = { generation: { include: { model: { include: { make: true } } } } } satisfies Prisma.VehicleVariantInclude;
type VariantRow = Prisma.VehicleVariantGetPayload<{ include: typeof variantInclude }>;

function toSelection(v: VariantRow): VehicleSelection {
  const g = v.generation;
  const make: VehicleMake = { id: g.model.make.id, name: g.model.make.name, slug: g.model.make.slug, popular: g.model.make.popular };
  const model: VehicleModel = { id: g.model.id, makeId: g.model.makeId, name: g.model.name, slug: g.model.slug };
  const generation: VehicleGeneration = { id: g.id, modelId: g.modelId, code: g.code, yearFrom: g.yearFrom, yearTo: g.yearTo };
  const variant: VehicleVariant = {
    id: v.id, generationId: v.generationId, name: v.name, engineCode: v.engineCode,
    fuelType: v.fuelType, powerKw: v.powerKw, engineCc: v.engineCc, drivetrain: v.drivetrain,
  };
  return { make, model, generation, variant, label: `${make.name} ${model.name} ${generation.code} ${variant.name}` };
}

/** Loads full vehicle hierarchies for many variant ids in one query. */
async function loadSelections(ids: string[]) {
  const unique = [...new Set(ids)];
  if (!unique.length) return new Map<string, VehicleSelection>();
  const rows = await prisma.vehicleVariant.findMany({ where: { id: { in: unique } }, include: variantInclude });
  return new Map(rows.map((r) => [r.id, toSelection(r)]));
}

const productInclude = {
  category: true,
  seller: { include: sellerInclude },
  inventory: true,
  compatibilities: { select: { variantId: true } },
  images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }], select: { id: true, url: true } },
} satisfies Prisma.ProductInclude;
type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export interface ProductListItem extends Product {
  category: Category;
  seller: Seller;
  donorVehicle: VehicleSelection;
}

function toCategory(c: { id: string; parentId: string | null; name: string; slug: string; icon: string | null }): Category {
  return { id: c.id, parentId: c.parentId, name: c.name, slug: c.slug, icon: c.icon ?? "engine" };
}

async function toListItems(rows: ProductRow[]): Promise<ProductListItem[]> {
  const selections = await loadSelections(rows.map((r) => r.donorVariantId).filter((x): x is string => !!x));
  const out: ProductListItem[] = [];
  for (const r of rows) {
    const donorVehicle = r.donorVariantId ? selections.get(r.donorVariantId) : undefined;
    if (!donorVehicle) continue; // every listing needs a donor/reference vehicle
    out.push({
      id: r.id,
      slug: r.slug,
      title: r.title,
      description: r.description,
      categoryId: r.categoryId,
      sellerId: r.sellerId,
      priceCents: r.priceCents,
      currency: "EUR",
      condition: r.condition,
      partNumber: r.partNumber ?? "",
      oemNumbers: r.oemNumbers,
      stock: Math.max(0, (r.inventory?.quantity ?? 0) - (r.inventory?.reserved ?? 0)),
      warrantyMonths: r.warrantyMonths,
      donor: {
        variantId: r.donorVariantId!,
        year: r.donorYear ?? 0,
        mileageKm: r.donorMileageKm,
        gearbox: r.donorGearbox ?? "MANUAL",
        color: r.donorColor,
      },
      compatibleVariantIds: r.compatibilities.map((c) => c.variantId),
      imageCount: Math.max(1, r.images.length), // 1 = placeholder when no photos yet
      images: r.images,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
      views: r.views,
      category: toCategory(r.category),
      seller: toSeller(r.seller),
      donorVehicle,
    });
  }
  return out;
}

/** Only active products from approved sellers are visible in the marketplace. */
const visible: Prisma.ProductWhereInput = { status: "ACTIVE", seller: { status: "APPROVED" } };

// ── Vehicles ────────────────────────────────────────

export async function getMakes(): Promise<VehicleMake[]> {
  const rows = await prisma.vehicleMake.findMany({ orderBy: { name: "asc" } });
  return rows.map(({ id, name, slug, popular }) => ({ id, name, slug, popular }));
}

/** Makes that have at least one model — used by the selector. */
export async function getSelectableMakes() {
  return prisma.vehicleMake.findMany({ where: { models: { some: {} } }, orderBy: { name: "asc" }, select: { id: true, name: true } });
}

export async function getModels(makeId: string) {
  return prisma.vehicleModel.findMany({ where: { makeId }, orderBy: { name: "asc" } });
}

export async function getGenerations(modelId: string) {
  return prisma.vehicleGeneration.findMany({ where: { modelId }, orderBy: { yearFrom: "asc" } });
}

export async function getVariants(generationId: string) {
  return prisma.vehicleVariant.findMany({ where: { generationId }, orderBy: [{ fuelType: "asc" }, { powerKw: "asc" }] });
}

export async function getVehicleSelection(variantId: string | undefined | null): Promise<VehicleSelection | null> {
  if (!variantId) return null;
  const v = await prisma.vehicleVariant.findUnique({ where: { id: variantId }, include: variantInclude });
  return v ? toSelection(v) : null;
}

/** Vehicles with the most compatible parts — one per generation. */
export async function getPopularVehicles(limit = 8): Promise<VehicleSelection[]> {
  const counts = await prisma.productVehicleCompatibility.groupBy({
    by: ["variantId"],
    where: { product: visible },
    _count: { variantId: true },
    orderBy: { _count: { variantId: "desc" } },
    take: limit * 6,
  });
  const selections = await loadSelections(counts.map((c) => c.variantId));
  const seenGen = new Set<string>();
  const out: VehicleSelection[] = [];
  for (const c of counts) {
    const sel = selections.get(c.variantId);
    if (!sel || seenGen.has(sel.generation.id)) continue;
    seenGen.add(sel.generation.id);
    out.push(sel);
    if (out.length >= limit) break;
  }
  return out;
}

/** Full make → model → generation → variant tree (admin). */
export async function getVehicleTree() {
  return prisma.vehicleMake.findMany({
    orderBy: { name: "asc" },
    include: {
      models: {
        orderBy: { name: "asc" },
        include: { generations: { orderBy: { yearFrom: "asc" }, include: { variants: { orderBy: { powerKw: "asc" } } } } },
      },
    },
  });
}

// ── Categories & sellers ───────────────────────────

export async function getRootCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({ where: { parentId: null }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return rows.map(toCategory);
}

export async function getCategoryTree() {
  const rows = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { children: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  });
  return rows.map((r) => ({ ...toCategory(r), children: r.children.map(toCategory) }));
}

export async function getCategoryBySlug(slug: string | undefined): Promise<Category | null> {
  if (!slug) return null;
  const c = await prisma.category.findUnique({ where: { slug } });
  return c ? toCategory(c) : null;
}

export async function getSellers(): Promise<Seller[]> {
  const rows = await prisma.seller.findMany({ include: sellerInclude, orderBy: { storeName: "asc" } });
  return rows.map(toSeller);
}

export async function getSeller(id: string): Promise<Seller | null> {
  const s = await prisma.seller.findUnique({ where: { id }, include: sellerInclude });
  return s ? toSeller(s) : null;
}

// ── Products ────────────────────────────────────────

export type SortKey = "relevance" | "price_asc" | "price_desc" | "newest" | "popular";

export interface SearchParams {
  q?: string;
  variantId?: string | null;
  category?: string; // slug (root or child)
  condition?: ProductCondition[];
  country?: string[];
  seller?: string;
  fuel?: string[];
  gearbox?: string[];
  minPrice?: number; // EUR
  maxPrice?: number;
  inStock?: boolean;
  warranty?: boolean;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export const normalizeCode = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s\-./]/g, "");

const orderByFor: Record<SortKey, Prisma.ProductOrderByWithRelationInput[]> = {
  // TODO: replace with PostgreSQL full-text ranking (ts_rank) via $queryRaw
  relevance: [{ views: "desc" }, { id: "asc" }],
  price_asc: [{ priceCents: "asc" }, { id: "asc" }],
  price_desc: [{ priceCents: "desc" }, { id: "asc" }],
  newest: [{ createdAt: "desc" }, { id: "asc" }],
  popular: [{ views: "desc" }, { id: "asc" }],
};

/**
 * Server-side search with filters, sorting and pagination. Only the requested
 * page is loaded — the browser never receives the whole catalogue.
 */
export async function searchProducts(params: SearchParams) {
  const pageSize = Math.min(48, params.pageSize ?? 20);
  const page = Math.max(1, params.page ?? 1);
  const and: Prisma.ProductWhereInput[] = [visible];

  // The core of the marketplace: only parts linked to the selected variant.
  if (params.variantId) and.push({ compatibilities: { some: { variantId: params.variantId } } });

  if (params.category) {
    const cat = await prisma.category.findUnique({ where: { slug: params.category }, include: { children: { select: { id: true } } } });
    if (cat) and.push({ categoryId: { in: [cat.id, ...cat.children.map((c) => c.id)] } });
  }

  const q = params.q?.trim();
  if (q) {
    const terms = q.split(/\s+/).filter(Boolean).slice(0, 6);
    const code = normalizeCode(q);
    and.push({
      OR: [
        {
          AND: terms.map((t) => ({
            OR: [
              { title: { contains: t, mode: "insensitive" } },
              { category: { name: { contains: t, mode: "insensitive" } } },
              { seller: { storeName: { contains: t, mode: "insensitive" } } },
            ],
          })),
        },
        ...(code.length >= 3
          ? [
              { partNumberNormalized: { contains: code } },
              { partNumber: { contains: q, mode: "insensitive" as const } },
              { oemNumbers: { has: q } },
            ]
          : []),
      ],
    });
  }

  if (params.condition?.length) and.push({ condition: { in: params.condition } });
  if (params.country?.length) and.push({ seller: { profile: { country: { in: params.country } } } });
  if (params.seller) and.push({ seller: { slug: params.seller } });
  if (params.fuel?.length)
    and.push({ compatibilities: { some: { variant: { fuelType: { in: params.fuel as Prisma.EnumFuelTypeFilter["in"] } } } } });
  if (params.gearbox?.length) and.push({ donorGearbox: { in: params.gearbox as Prisma.EnumGearboxNullableFilter["in"] } });
  if (params.minPrice != null) and.push({ priceCents: { gte: params.minPrice * 100 } });
  if (params.maxPrice != null) and.push({ priceCents: { lte: params.maxPrice * 100 } });
  if (params.inStock) and.push({ inventory: { quantity: { gt: prisma.inventory.fields.reserved } } }); // available = quantity − reserved
  if (params.warranty) and.push({ warrantyMonths: { gt: 0 } });

  const where: Prisma.ProductWhereInput = { AND: and };
  const [total, rows] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: orderByFor[params.sort ?? "relevance"],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: await toListItems(rows),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductListItem | null> {
  const row = await prisma.product.findFirst({ where: { slug, ...visible }, include: productInclude });
  if (!row) return null;
  return (await toListItems([row]))[0] ?? null;
}

/** `onlyVisible` hides drafts and products of unapproved sellers (use it for anything customers can buy). */
export async function getProductsByIds(ids: string[], { onlyVisible = false } = {}): Promise<ProductListItem[]> {
  if (!ids.length) return [];
  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, ...(onlyVisible ? visible : {}) },
    include: productInclude,
  });
  const items = await toListItems(rows);
  // keep the caller's order
  return ids.map((id) => items.find((p) => p.id === id)).filter((p): p is ProductListItem => !!p);
}

/** Same category, fitting at least one of the same vehicles. */
export async function getRelatedProducts(product: Product, limit = 6) {
  const rows = await prisma.product.findMany({
    where: {
      ...visible,
      id: { not: product.id },
      categoryId: product.categoryId,
      compatibilities: { some: { variantId: { in: product.compatibleVariantIds } } },
    },
    include: productInclude,
    orderBy: { priceCents: "asc" },
    take: limit,
  });
  return toListItems(rows);
}

export async function getRecentProducts(limit = 10) {
  const rows = await prisma.product.findMany({ where: visible, include: productInclude, orderBy: { createdAt: "desc" }, take: limit });
  return toListItems(rows);
}

export async function getCompatibleVehicles(product: Product): Promise<VehicleSelection[]> {
  const map = await loadSelections(product.compatibleVariantIds);
  return product.compatibleVariantIds.map((id) => map.get(id)).filter((s): s is VehicleSelection => !!s);
}

export async function countCompatible(variantId: string) {
  return prisma.product.count({ where: { ...visible, compatibilities: { some: { variantId } } } });
}

export async function getCatalogueStats() {
  const [products, sellers, makes, variants] = await prisma.$transaction([
    prisma.product.count({ where: visible }),
    prisma.seller.count({ where: { status: "APPROVED" } }),
    prisma.vehicleMake.count(),
    prisma.vehicleVariant.count(),
  ]);
  return { products, sellers, makes, variants };
}

/** Suggestions for the header search box. */
export async function suggest(q: string, limit = 8) {
  const term = q.trim();
  if (term.length < 2) return [];
  const code = normalizeCode(term);
  const [models, cats, products] = await prisma.$transaction([
    prisma.vehicleModel.findMany({
      where: { OR: [{ name: { contains: term, mode: "insensitive" } }, { make: { name: { contains: term, mode: "insensitive" } } }] },
      include: { make: true },
      take: 4,
    }),
    prisma.category.findMany({ where: { name: { contains: term, mode: "insensitive" } }, take: 3 }),
    prisma.product.findMany({
      where: {
        ...visible,
        OR: [{ title: { contains: term, mode: "insensitive" } }, ...(code.length >= 3 ? [{ partNumberNormalized: { contains: code } }] : [])],
      },
      select: { title: true, slug: true },
      orderBy: { views: "desc" },
      take: limit,
    }),
  ]);
  const out: { label: string; href: string; kind: "vehicle" | "category" | "part" }[] = [
    ...models.map((m) => ({ label: `${m.make.name} ${m.name}`, href: `/parts?q=${encodeURIComponent(`${m.make.name} ${m.name}`)}`, kind: "vehicle" as const })),
    ...cats.map((c) => ({ label: c.name, href: `/parts?category=${c.slug}`, kind: "category" as const })),
    ...products.map((p) => ({ label: p.title, href: `/parts/${p.slug}`, kind: "part" as const })),
  ];
  return out.slice(0, limit);
}
