import "server-only";
import { prisma } from "./db";
import { getProductsByIds } from "./catalog";
import { orderStats } from "./orders";

// Dashboard queries — everything comes from PostgreSQL.
// Every seller query is scoped by the sellerId from the authenticated
// session (requireSeller) — never from the request.

export async function sellerOverview(sellerId: string) {
  const [totalProducts, activeProducts, stock] = await prisma.$transaction([
    prisma.product.count({ where: { sellerId } }),
    prisma.product.count({ where: { sellerId, status: "ACTIVE", inventory: { quantity: { gt: 0 } } } }),
    prisma.inventory.aggregate({ where: { product: { sellerId } }, _sum: { quantity: true } }),
  ]);
  const o = await orderStats({ sellerId });
  return {
    totalProducts,
    activeProducts,
    unitsInStock: stock._sum.quantity ?? 0,
    orders: o.orders,
    pending: o.toFulfil,
    revenue: o.revenue,
  };
}

export async function sellerProducts(sellerId: string) {
  const ids = await prisma.product.findMany({ where: { sellerId }, select: { id: true }, orderBy: { createdAt: "desc" } });
  return getProductsByIds(ids.map((p) => p.id));
}

export async function adminOverview() {
  const [customers, sellers, pendingSellers, products] = await prisma.$transaction([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.seller.count(),
    prisma.seller.count({ where: { status: "PENDING" } }),
    prisma.product.count(),
  ]);
  const o = await orderStats();
  return { customers, sellers, pendingSellers, products, orders: o.orders, toFulfil: o.toFulfil, revenue: o.revenue, pendingReturns: o.pendingReturns };
}

export async function sellersForAdmin() {
  const rows = await prisma.seller.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { profile: true, user: { select: { email: true, firstName: true, lastName: true } }, _count: { select: { products: true } } },
  });
  return rows.map((s) => ({
    id: s.id,
    storeName: s.storeName,
    status: s.status,
    email: s.user.email,
    contact: `${s.user.firstName} ${s.user.lastName}`,
    city: s.profile?.city ?? "",
    country: s.profile?.country ?? "",
    rating: Number(s.ratingAvg),
    products: s._count.products,
    createdAt: s.createdAt,
  }));
}

export async function auditLogs(limit = 100) {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { actor: { select: { email: true } } },
  });
}

/** A product for the seller's edit form — only if it belongs to that seller. */
export async function sellerProductForEdit(sellerId: string, productId: string) {
  const p = await prisma.product.findFirst({
    where: { id: productId, sellerId },
    include: {
      inventory: true,
      images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] },
      compatibilities: { include: { variant: { include: { generation: { include: { model: { include: { make: true } } } } } } } },
    },
  });
  if (!p) return null;
  return {
    id: p.id,
    title: p.title,
    categoryId: p.categoryId,
    condition: p.condition,
    partNumber: p.partNumber ?? "",
    oemNumbers: p.oemNumbers.join(", "),
    price: (p.priceCents / 100).toFixed(2),
    stock: p.inventory?.quantity ?? 0,
    warrantyMonths: p.warrantyMonths,
    description: p.description,
    donorYear: p.donorYear ?? undefined,
    mileageKm: p.donorMileageKm ?? undefined,
    gearbox: p.donorGearbox ?? "",
    images: p.images.map((i) => ({ id: i.id, url: i.url, isPrimary: i.isPrimary })),
    vehicles: p.compatibilities.map((c) => {
      const v = c.variant, g = v.generation;
      return { id: v.id, label: `${g.model.make.name} ${g.model.name} ${g.code} ${v.name}` };
    }),
  };
}
export type EditableProduct = NonNullable<Awaited<ReturnType<typeof sellerProductForEdit>>>;
