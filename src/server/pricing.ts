import "server-only";
import { getProductsByIds, type ProductListItem } from "./catalog";

export const VAT_RATE = 0.21; // prices are shown VAT-inclusive
const SERVICE_FEE_RATE = 0.025;
const SERVICE_FEE_MIN = 150; // cents

export type DeliveryMethod = "standard" | "express" | "pickup";

export const deliveryOptions: Record<DeliveryMethod, { label: string; days: string; perSeller: number }> = {
  standard: { label: "Standard courier", days: "3–5 working days", perSeller: 990 },
  express: { label: "Express courier", days: "1–2 working days", perSeller: 1990 },
  pickup: { label: "Parcel locker", days: "3–6 working days", perSeller: 590 },
};

export interface QuoteLine {
  product: ProductListItem;
  qty: number;
  available: number;
  unitCents: number;
  lineCents: number;
  issue?: "OUT_OF_STOCK" | "QTY_REDUCED" | "NOT_FOUND";
}

/**
 * Server-side price calculation. The browser only sends product ids and
 * quantities; prices, stock, delivery and fees are always recalculated here.
 */
export async function quoteCart(items: { productId: string; qty: number }[], delivery: DeliveryMethod = "standard") {
  const products = await getProductsByIds(items.map((i) => i.productId), { onlyVisible: true });
  const lines: QuoteLine[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const qty = Math.min(item.qty, product.stock);
    lines.push({
      product,
      qty,
      available: product.stock,
      unitCents: product.priceCents,
      lineCents: product.priceCents * qty,
      issue: product.stock === 0 ? "OUT_OF_STOCK" : qty < item.qty ? "QTY_REDUCED" : undefined,
    });
  }
  const purchasable = lines.filter((l) => l.qty > 0);
  const sellerIds = new Set(purchasable.map((l) => l.product.sellerId));
  const subtotal = purchasable.reduce((s, l) => s + l.lineCents, 0);
  const shipping = sellerIds.size * deliveryOptions[delivery].perSeller;
  const serviceFee = subtotal > 0 ? Math.max(SERVICE_FEE_MIN, Math.round(subtotal * SERVICE_FEE_RATE)) : 0;
  const total = subtotal + shipping + serviceFee;
  const vat = Math.round(total - total / (1 + VAT_RATE));
  return { lines, sellerCount: sellerIds.size, subtotal, shipping, serviceFee, total, vat, delivery };
}

export type CartQuote = Awaited<ReturnType<typeof quoteCart>>;
