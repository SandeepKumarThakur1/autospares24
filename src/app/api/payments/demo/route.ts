import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getCurrentUser } from "@/server/auth/session";
import { confirmPayment, demoPaymentsEnabled, OrderError } from "@/server/orders";

// TEST PAYMENT — development only.
// Simulates a successful payment by calling confirmPayment(), the same function the
// real payment webhook will call. Disabled when PAYMENT_PROVIDER is set to a real
// gateway, and in production (unless ALLOW_DEMO_PAYMENTS=true for a staging site).

const schema = z.object({ paymentId: z.string().min(1).max(40) });

export async function POST(req: Request) {
  if (!demoPaymentsEnabled()) return NextResponse.json({ error: { code: "DISABLED", message: "Test payments are disabled." } }, { status: 404 });

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Please sign in." } }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION", message: "Invalid request" } }, { status: 400 });

  // Only the customer who placed the orders can pay for them
  const owns = await prisma.order.count({ where: { paymentId: parsed.data.paymentId, customerId: user.id } });
  if (!owns) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Payment not found" } }, { status: 404 });

  try {
    const r = await confirmPayment(parsed.data.paymentId);
    return NextResponse.json({ ok: true, alreadyPaid: r.alreadyPaid });
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: { code: "ORDER", message: e.message } }, { status: e.status });
    console.error("demo payment failed", e);
    return NextResponse.json({ error: { code: "SERVER", message: "Payment failed. Please try again." } }, { status: 500 });
  }
}
