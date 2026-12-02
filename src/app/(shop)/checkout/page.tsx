import type { Metadata } from "next";
import { CheckoutFlow } from "./checkout-flow";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container-page py-8">
      <CheckoutFlow />
    </div>
  );
}
