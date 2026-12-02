import { NextResponse } from "next/server";
import { cartItemsSchema } from "@/lib/validation";
import { quoteCart, type DeliveryMethod } from "@/server/pricing";

// POST /api/cart/quote  { items: [{ productId, qty }], delivery? }
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = cartItemsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION", message: "Invalid cart" } }, { status: 400 });
  const delivery = (["standard", "express", "pickup"] as const).includes(body?.delivery) ? (body.delivery as DeliveryMethod) : "standard";
  return NextResponse.json(await quoteCart(parsed.data.items, delivery));
}
