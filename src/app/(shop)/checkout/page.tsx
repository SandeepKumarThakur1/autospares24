import type { Metadata } from "next";
import { LogIn } from "lucide-react";
import { CheckoutFlow } from "./checkout-flow";
import { getCurrentUser } from "@/server/auth/session";
import { demoPaymentsEnabled } from "@/server/orders";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  // Orders belong to an account (order history, tracking, returns), so checkout needs a sign-in.
  // The cart is kept in the browser, so nothing is lost while signing in.
  if (!user)
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-[var(--radius-card)] bg-white p-8 text-center ring-1 ring-ink-200">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent-50 text-accent-600"><LogIn className="size-6" /></span>
          <h1 className="mt-4 text-2xl font-extrabold text-ink-900">Sign in to check out</h1>
          <p className="mt-2 text-ink-600">Your cart is saved. Sign in or create a free account to place your order and track it.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/login?next=/checkout">Sign in</ButtonLink>
            <ButtonLink href="/register?next=/checkout" variant="outline">Create account</ButtonLink>
          </div>
        </div>
      </div>
    );

  return (
    <div className="container-page py-8">
      <CheckoutFlow prefill={{ fullName: `${user.firstName} ${user.lastName}`.trim(), email: user.email }} demoPayment={demoPaymentsEnabled()} />
    </div>
  );
}
