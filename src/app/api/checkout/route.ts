import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth/session";
import { CheckoutError, demoPaymentsEnabled, placeOrders } from "@/server/orders";

// Checkout: creates real orders in PostgreSQL.
// Stock is reserved and one order per seller is created inside one transaction
// (src/server/orders.ts). Orders stay "Pending payment" until the payment is
// confirmed — by the payment provider's signed webhook once a gateway is connected,
// or by the test payment (/api/payments/demo) during development.

const err = (code: string, message: string, status: number, fields?: unknown) =>
  NextResponse.json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return err("UNAUTHORIZED", "Please sign in to place your order.", 401);

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return err("VALIDATION", "Please check the form", 400, parsed.error.flatten().fieldErrors);

  try {
    const result = await placeOrders({
      customerId: user.id,
      customerSellerId: user.seller?.id,
      ...parsed.data,
    });
    return NextResponse.json(
      {
        paymentId: result.paymentId,
        total: result.totalCents,
        orders: result.orders.map((o) => ({ number: o.number, total: o.totalCents, storeName: o.storeName })),
        orderNumber: result.orders[0]?.number,
        demoPayment: demoPaymentsEnabled(),
      },
      { status: result.replay ? 200 : 201 },
    );
  } catch (e) {
    if (e instanceof CheckoutError) return err(e.code, e.message, e.status);
    console.error("checkout failed", e);
    return err("SERVER", "We couldn't place your order. Please try again.", 500);
  }
}
