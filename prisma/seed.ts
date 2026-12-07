/* eslint-disable no-console */
// Seeds PostgreSQL with the same demo catalogue the frontend uses (src/data).
// Run: npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { makes, models, generations, variants, slugify } from "../src/data/vehicles";
import { categories } from "../src/data/categories";
import { sellers } from "../src/data/sellers";
import { products } from "../src/data/products";

const prisma = new PrismaClient();

// Demo logins (development only — change or remove before going live)
export const DEMO_PASSWORDS = { admin: "Admin12345", seller: "Seller12345", customer: "Customer12345" };

async function main() {
  const [adminHash, sellerHash, customerHash] = await Promise.all([
    bcrypt.hash(DEMO_PASSWORDS.admin, 12),
    bcrypt.hash(DEMO_PASSWORDS.seller, 12),
    bcrypt.hash(DEMO_PASSWORDS.customer, 12),
  ]);

  console.log("Seeding vehicles…");
  for (const m of makes) await prisma.vehicleMake.upsert({ where: { id: m.id }, update: {}, create: { id: m.id, name: m.name, slug: m.slug, popular: !!m.popular } });
  for (const m of models) await prisma.vehicleModel.upsert({ where: { id: m.id }, update: {}, create: m });
  for (const g of generations) await prisma.vehicleGeneration.upsert({ where: { id: g.id }, update: {}, create: g });
  for (const v of variants)
    await prisma.vehicleVariant.upsert({ where: { id: v.id }, update: {}, create: { ...v, slug: slugify(v.name) } });

  console.log("Seeding categories…");
  for (const c of categories.filter((c) => !c.parentId)) await prisma.category.upsert({ where: { id: c.id }, update: {}, create: c });
  for (const c of categories.filter((c) => c.parentId)) await prisma.category.upsert({ where: { id: c.id }, update: {}, create: c });

  console.log("Seeding sellers…");
  for (const s of sellers) {
    // The first demo seller gets an easy-to-remember login
    const email = s.id === "sl_northline" ? "seller@autospares24.com" : `${s.slug}@demo.autospares24.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { passwordHash: sellerHash },
      create: { email, passwordHash: sellerHash, firstName: s.storeName.split(" ")[0], lastName: "Owner", role: "SELLER" },
    });
    await prisma.seller.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id, userId: user.id, storeName: s.storeName, slug: s.slug, status: s.verified ? "APPROVED" : "PENDING",
        ratingAvg: s.rating, ratingCount: s.reviewCount,
        profile: { create: { companyName: s.storeName, registrationNo: "DEMO", city: s.city, country: s.country } },
      },
    });
  }

  console.log("Seeding products + compatibility…");
  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id, slug: p.slug, title: p.title, description: p.description, categoryId: p.categoryId, sellerId: p.sellerId,
        priceCents: p.priceCents, currency: p.currency, condition: p.condition, status: "ACTIVE", warrantyMonths: p.warrantyMonths,
        partNumber: p.partNumber, oemNumbers: p.oemNumbers, partNumberNormalized: p.oemNumbers[0].replace(/[\s\-./]/g, ""),
        donorVariantId: p.donor.variantId, donorYear: p.donor.year, donorMileageKm: p.donor.mileageKm, donorGearbox: p.donor.gearbox,
        donorColor: p.donor.color, views: p.views, createdAt: new Date(p.createdAt),
        inventory: { create: { quantity: p.stock } },
        compatibilities: { create: p.compatibleVariantIds.map((variantId) => ({ variantId })) },
      },
    });
  }

  await prisma.user.upsert({
    where: { email: "admin@autospares24.com" },
    update: { passwordHash: adminHash, role: "ADMIN" },
    create: { email: "admin@autospares24.com", passwordHash: adminHash, firstName: "Admin", lastName: "User", role: "ADMIN" },
  });
  await prisma.user.upsert({
    where: { email: "customer@autospares24.com" },
    update: { passwordHash: customerHash },
    create: { email: "customer@autospares24.com", passwordHash: customerHash, firstName: "Demo", lastName: "Customer", role: "CUSTOMER" },
  });

  // A few past orders so the seller and admin order screens have something to show.
  // Only created once (skipped when the demo customer already has orders).
  const customer = await prisma.user.findUniqueOrThrow({ where: { email: "customer@autospares24.com" } });
  if ((await prisma.order.count({ where: { customerId: customer.id } })) === 0) {
    console.log("Seeding demo orders…");
    const address = { fullName: "Demo Customer", email: customer.email, phone: "+37060000000", street: "Gedimino pr. 1", city: "Vilnius", postalCode: "01103", country: "LT" };
    const northline = products.filter((p) => p.sellerId === "sl_northline").slice(0, 3);
    const demo: { status: "PAYMENT_CONFIRMED" | "SHIPPED" | "DELIVERED"; daysAgo: number }[] = [
      { status: "PAYMENT_CONFIRMED", daysAgo: 0 },
      { status: "SHIPPED", daysAgo: 3 },
      { status: "DELIVERED", daysAgo: 12 },
    ];
    for (const [i, p] of northline.entries()) {
      const { status, daysAgo } = demo[i];
      const createdAt = new Date(Date.now() - daysAgo * 86_400_000);
      const shipping = 990;
      const fee = Math.max(150, Math.round(p.priceCents * 0.025));
      const total = p.priceCents + shipping + fee;
      const payment = await prisma.payment.create({
        data: { provider: "demo", providerPaymentId: `demo_seed_${i + 1}`, status: "SUCCEEDED", amountCents: total, currency: "EUR", idempotencyKey: `seed-order-${i + 1}`, createdAt },
      });
      await prisma.order.create({
        data: {
          number: `AS24-${createdAt.getFullYear()}-DEMO000${i + 1}`,
          customerId: customer.id, sellerId: p.sellerId, paymentId: payment.id, status,
          subtotalCents: p.priceCents, shippingCents: shipping, serviceFeeCents: fee,
          taxCents: Math.round(total - total / 1.21), totalCents: total,
          shippingAddress: address, deliveryMethod: "standard", idempotencyKey: `seed-order-${i + 1}`, createdAt,
          items: { create: { productId: p.id, titleSnapshot: p.title, partNumber: p.partNumber, unitPriceCents: p.priceCents, quantity: 1 } },
          ...(status !== "PAYMENT_CONFIRMED"
            ? { shipment: { create: { carrier: "DPD", trackingNumber: `05809${String(1234567 + i)}`, shippedAt: new Date(createdAt.getTime() + 86_400_000), deliveredAt: status === "DELIVERED" ? new Date(createdAt.getTime() + 3 * 86_400_000) : null } } }
            : {}),
        },
      });
    }
  }

  console.log("Demo logins:");
  console.log(`  admin@autospares24.com    / ${DEMO_PASSWORDS.admin}`);
  console.log(`  seller@autospares24.com   / ${DEMO_PASSWORDS.seller}`);
  console.log(`  customer@autospares24.com / ${DEMO_PASSWORDS.customer}`);

  console.log(`Done: ${makes.length} makes, ${variants.length} variants, ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
