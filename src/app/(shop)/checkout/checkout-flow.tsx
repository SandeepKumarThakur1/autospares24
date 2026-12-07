"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, CircleCheck, Clock, Lock, Truck, Package, Zap } from "lucide-react";
import { useStore } from "@/components/cart/store-provider";
import { useQuote } from "@/components/cart/use-quote";
import { OrderSummary } from "@/components/cart/order-summary";
import { Field, Input, Select } from "@/components/ui/field";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { addressSchema, type Address } from "@/lib/validation";
import { formatPrice } from "@/lib/money";
import { countryNames } from "@/data/sellers";
import type { DeliveryMethod } from "@/server/pricing";
import { cn } from "@/lib/utils";
import { PAYMENT_WINDOW_MINUTES } from "@/lib/orders";

const steps = ["Address", "Delivery", "Review", "Payment"] as const;
const deliveryUi: { id: DeliveryMethod; label: string; days: string; price: number; Icon: typeof Truck }[] = [
  { id: "standard", label: "Standard courier", days: "3–5 working days", price: 990, Icon: Truck },
  { id: "express", label: "Express courier", days: "1–2 working days", price: 1990, Icon: Zap },
  { id: "pickup", label: "Parcel locker", days: "3–6 working days", price: 590, Icon: Package },
];

const emptyAddress: Address = { fullName: "", email: "", phone: "", street: "", city: "", postalCode: "", country: "LT" };

interface PlacedOrder {
  paymentId: string;
  total: number;
  orders: { number: string; total: number; storeName: string }[];
  demoPayment: boolean;
}

export function CheckoutFlow({ prefill, demoPayment }: { prefill: { fullName: string; email: string }; demoPayment: boolean }) {
  const { cart, ready, clearCart } = useStore();
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>({ ...emptyAddress, ...prefill });
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [placing, setPlacing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);
  const { quote } = useQuote(cart, ready, delivery);

  if (order) return <OrderPlaced order={order} />;

  if (ready && cart.length === 0)
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">Your cart is empty</h1>
        <ButtonLink href="/parts" className="mt-6">Browse parts</ButtonLink>
      </div>
    );

  function nextFromAddress(e: React.FormEvent) {
    e.preventDefault();
    const r = addressSchema.safeParse(address);
    if (!r.success) {
      const f = r.error.flatten().fieldErrors;
      setErrors(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])) as typeof errors);
      return;
    }
    setErrors({});
    setStep(1);
  }

  async function placeOrder() {
    setPlacing(true);
    setServerError(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart, address, delivery, idempotencyKey }),
    });
    const data = await res.json().catch(() => ({}));
    setPlacing(false);
    if (res.status === 401) {
      window.location.href = "/login?next=/checkout";
      return;
    }
    if (!res.ok) return setServerError(data?.error?.message ?? "Something went wrong. Please try again.");
    setOrder({ paymentId: data.paymentId, total: data.total, orders: data.orders, demoPayment: !!data.demoPayment });
    clearCart();
  }

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddress((a) => ({ ...a, [k]: e.target.value }));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-2xl font-extrabold text-ink-900">Checkout</h1>
        <ol className="mt-5 flex items-center gap-2 text-sm">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <button disabled={i > step} onClick={() => setStep(i)} className={cn("flex items-center gap-2 font-semibold", i <= step ? "text-ink-900" : "text-ink-400")}>
                <span className={cn("grid size-7 place-items-center rounded-full text-xs", i < step ? "bg-ok-600 text-white" : i === step ? "bg-accent-600 text-white" : "bg-ink-200 text-ink-500")}>
                  {i < step ? <Check className="size-3.5" /> : i + 1}
                </span>
                <span className="hidden sm:inline">{s}</span>
              </button>
              {i < steps.length - 1 && <span className="h-px w-6 bg-ink-300 sm:w-10" />}
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
          {step === 0 && (
            <form onSubmit={nextFromAddress} noValidate>
              <h2 className="text-lg font-bold text-ink-900">Delivery address</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.fullName} className="sm:col-span-2"><Input value={address.fullName} onChange={set("fullName")} autoComplete="name" aria-invalid={!!errors.fullName} /></Field>
                <Field label="Email" error={errors.email}><Input type="email" value={address.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} /></Field>
                <Field label="Phone" error={errors.phone}><Input type="tel" value={address.phone} onChange={set("phone")} autoComplete="tel" aria-invalid={!!errors.phone} /></Field>
                <Field label="Street and house number" error={errors.street} className="sm:col-span-2"><Input value={address.street} onChange={set("street")} autoComplete="street-address" aria-invalid={!!errors.street} /></Field>
                <Field label="City" error={errors.city}><Input value={address.city} onChange={set("city")} autoComplete="address-level2" aria-invalid={!!errors.city} /></Field>
                <Field label="Postal code" error={errors.postalCode}><Input value={address.postalCode} onChange={set("postalCode")} autoComplete="postal-code" aria-invalid={!!errors.postalCode} /></Field>
                <Field label="Country">
                  <Select value={address.country} onChange={set("country")}>
                    {Object.entries(countryNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </Select>
                </Field>
              </div>
              <Button className="mt-6">Continue to delivery</Button>
            </form>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900">Delivery method</h2>
              <p className="mt-1 text-sm text-ink-500">Each seller ships separately — the price is per seller.</p>
              <div className="mt-5 grid gap-3">
                {deliveryUi.map(({ id, label, days, price, Icon }) => (
                  <label key={id} className={cn("flex cursor-pointer items-center gap-4 rounded-lg p-4 ring-1 transition", delivery === id ? "bg-accent-50 ring-2 ring-accent-600" : "ring-ink-200 hover:ring-ink-400")}>
                    <input type="radio" name="delivery" checked={delivery === id} onChange={() => setDelivery(id)} className="accent-accent-600" />
                    <Icon className="size-5 text-ink-600" />
                    <span className="flex-1"><span className="block font-semibold text-ink-900">{label}</span><span className="text-sm text-ink-500">{days}</span></span>
                    <span className="font-semibold">{formatPrice(price)}</span>
                  </label>
                ))}
              </div>
              <div className="mt-6 flex gap-2"><Button variant="outline" onClick={() => setStep(0)}>Back</Button><Button onClick={() => setStep(2)}>Review order</Button></div>
            </div>
          )}

          {step === 2 && quote && (
            <div>
              <h2 className="text-lg font-bold text-ink-900">Review your order</h2>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-ink-50 p-4">
                  <p className="font-semibold text-ink-900">Ship to</p>
                  <p className="mt-1 text-ink-600">{address.fullName}<br />{address.street}<br />{address.postalCode} {address.city}, {countryNames[address.country]}<br />{address.email} · {address.phone}</p>
                </div>
                <div className="rounded-lg bg-ink-50 p-4">
                  <p className="font-semibold text-ink-900">Delivery</p>
                  <p className="mt-1 text-ink-600">{deliveryUi.find((d) => d.id === delivery)!.label} · {deliveryUi.find((d) => d.id === delivery)!.days}</p>
                </div>
              </div>
              <ul className="mt-4 divide-y divide-ink-100 text-sm">
                {quote.lines.map((l) => (
                  <li key={l.product.id} className="flex justify-between gap-4 py-3">
                    <span><span className="font-medium text-ink-900">{l.product.title}</span> <span className="text-ink-500">× {l.qty} · {l.product.seller.storeName}</span></span>
                    <span className="font-semibold">{formatPrice(l.lineCents)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex gap-2"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button onClick={() => setStep(3)}>Continue to payment</Button></div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-lg font-bold text-ink-900">Payment</h2>
              {demoPayment ? (
                <Alert tone="warn" title="Test mode — no real money" className="mt-4">
                  The payment gateway is not connected yet. Your order is saved and the parts are reserved for {PAYMENT_WINDOW_MINUTES} minutes; on the next screen you can complete a test payment.
                </Alert>
              ) : (
                <Alert tone="info" title="Pay after placing the order" className="mt-4">
                  Your order is saved and the parts are reserved for {PAYMENT_WINDOW_MINUTES} minutes while you pay.
                </Alert>
              )}
              <p className="mt-4 text-sm text-ink-600">
                By placing the order you agree to the <Link href="/help/terms" className="font-semibold text-info-600 hover:underline">terms</Link>. Each seller ships their parts separately.
              </p>
              {serverError && <Alert tone="danger" className="mt-4">{serverError} <Link href="/cart" className="font-semibold underline">Review cart</Link></Alert>}
              <div className="mt-6 flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={placeOrder} disabled={placing || !quote}><Lock className="size-4" /> {placing ? "Placing order…" : `Place order${quote ? ` · ${formatPrice(quote.total)}` : ""}`}</Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <aside className="lg:sticky lg:top-40 lg:self-start">{quote && <OrderSummary quote={quote} />}</aside>
    </div>
  );
}

function OrderPlaced({ order }: { order: PlacedOrder }) {
  const [paid, setPaid] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function payNow() {
    setPaying(true);
    setError(null);
    const res = await fetch("/api/payments/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: order.paymentId }),
    });
    const data = await res.json().catch(() => ({}));
    setPaying(false);
    if (!res.ok) return setError(data?.error?.message ?? "Payment failed. Please try again.");
    setPaid(true);
  }

  const many = order.orders.length > 1;
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <span className={cn("mx-auto grid size-16 place-items-center rounded-full", paid ? "bg-ok-50 text-ok-600" : "bg-warn-50 text-warn-600")}>
        {paid ? <CircleCheck className="size-8" /> : <Clock className="size-8" />}
      </span>
      <h1 className="mt-5 text-2xl font-extrabold text-ink-900">{paid ? "Payment received — thank you!" : many ? "Orders placed" : "Order placed"}</h1>
      <p className="mt-2 text-ink-600">
        {paid
          ? "The sellers have been notified and will prepare your parts."
          : `Total ${formatPrice(order.total)} · waiting for payment. The parts are reserved for ${PAYMENT_WINDOW_MINUTES} minutes.`}
      </p>
      <ul className="mt-6 divide-y divide-ink-100 rounded-[var(--radius-card)] bg-white text-left text-sm ring-1 ring-ink-200">
        {order.orders.map((o) => (
          <li key={o.number} className="flex items-center justify-between gap-3 px-4 py-3">
            <span>
              <Link href={`/account/orders/${o.number}`} className="font-mono font-semibold text-ink-900 hover:underline">{o.number}</Link>
              <span className="block text-ink-500">{o.storeName}</span>
            </span>
            <span className="font-semibold">{formatPrice(o.total)}</span>
          </li>
        ))}
      </ul>
      {many && <p className="mt-2 text-xs text-ink-500">Your cart had parts from {order.orders.length} sellers, so there is one order per seller — paid together.</p>}
      {error && <Alert tone="danger" className="mt-4 text-left">{error}</Alert>}
      {!paid && order.demoPayment && (
        <>
          <Button onClick={payNow} disabled={paying} className="mt-6 w-full"><Lock className="size-4" /> {paying ? "Processing…" : `Pay ${formatPrice(order.total)} (test payment)`}</Button>
          <p className="mt-2 text-xs text-ink-500">Test mode: no card is charged. A real payment gateway replaces this button before launch.</p>
        </>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/account/orders" variant={paid ? "primary" : "outline"}>View my orders</ButtonLink>
        <ButtonLink href="/parts" variant="outline">Continue shopping</ButtonLink>
      </div>
    </div>
  );
}
