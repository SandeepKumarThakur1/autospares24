import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { quoteCart } from "@/server/pricing";

// Demo-mode checkout. Validates input and recalculates the order on the server.
// TODO (Stage 4): inside a Prisma transaction — reserve stock, create one Order
// per seller with frozen prices, create a Payment and a gateway PaymentIntent.
// Orders become PAID only via the signed payment webhook (/api/payments/webhook).
const seen = new Map<string, string>(); // idempotencyKey → order number (in-memory demo)

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "VALIDATION", message: "Please check the form", fields: parsed.error.flatten().fieldErrors } }, { status: 400 });
  }
  const { items, delivery, idempotencyKey } = parsed.data;
  const existing = seen.get(idempotencyKey);
  if (existing) return NextResponse.json({ orderNumber: existing, demo: true });

  const quote = await quoteCart(items, delivery);
  if (quote.lines.some((l) => l.issue)) {
    return NextResponse.json({ error: { code: "STOCK_CHANGED", message: "Some items changed in price or stock. Please review your cart." } }, { status: 409 });
  }
  if (quote.subtotal === 0) return NextResponse.json({ error: { code: "EMPTY", message: "Your cart is empty" } }, { status: 400 });

  const orderNumber = `AS24-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  seen.set(idempotencyKey, orderNumber);
  return NextResponse.json({ orderNumber, total: quote.total, demo: true }, { status: 201 });
}
