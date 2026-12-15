"use client";

import Link from "next/link";
import { BadgeCheck, Minus, Plus, ShoppingCart, Trash2, Heart, TriangleAlert } from "@/components/icons";
import { useStore } from "@/components/cart/store-provider";
import { useQuote } from "@/components/cart/use-quote";
import { OrderSummary } from "@/components/cart/order-summary";
import { ProductPhoto } from "@/components/product/product-photo";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";

export function CartView() {
  const { cart, ready, setQty, removeFromCart, clearCart, toggleWishlist, inWishlist } = useStore();
  const { quote, loading, error } = useQuote(cart, ready);

  if (ready && cart.length === 0)
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-ink-100 text-ink-500"><ShoppingCart className="size-7" /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink-900">Your cart is empty</h1>
        <p className="mt-2 text-ink-500">Select your vehicle and find parts that fit.</p>
        <ButtonLink href="/parts" className="mt-6">Browse parts</ButtonLink>
      </div>
    );

  if (!ready || (loading && !quote)) return <CartSkeleton />;
  if (error || !quote) return <p className="text-danger-600">{error}</p>;

  // group lines by seller
  const bySeller = new Map<string, typeof quote.lines>();
  for (const l of quote.lines) bySeller.set(l.product.sellerId, [...(bySeller.get(l.product.sellerId) ?? []), l]);
  const hasIssues = quote.lines.some((l) => l.issue);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="mb-4 flex items-end justify-between">
          <h1 className="text-2xl font-extrabold text-ink-900">Shopping cart <span className="text-lg font-semibold text-ink-400">({cart.length})</span></h1>
          <button onClick={clearCart} className="text-sm font-medium text-ink-500 hover:text-danger-600">Clear cart</button>
        </div>
        <div className="space-y-4">
          {[...bySeller.entries()].map(([sellerId, lines]) => (
            <section key={sellerId} className="rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
              <header className="flex items-center gap-2 border-b border-ink-100 px-5 py-3 text-sm">
                {lines[0].product.seller.verified && <BadgeCheck className="size-4 text-info-600" />}
                <span className="font-semibold text-ink-900">{lines[0].product.seller.storeName}</span>
                <span className="text-ink-500">· ships from {lines[0].product.seller.city}</span>
              </header>
              <ul className="divide-y divide-ink-100">
                {lines.map((l) => {
                  const p = l.product;
                  return (
                    <li key={p.id} className="grid grid-cols-[88px_1fr] gap-4 p-5 sm:grid-cols-[110px_1fr_auto]">
                      <Link href={`/parts/${p.slug}`} className="overflow-hidden rounded-lg"><ProductPhoto url={p.images?.[0]?.url} alt={p.title} icon={p.category.icon} seed={p.id} size="sm" sizes="110px" className="aspect-[4/3]" /></Link>
                      <div className="min-w-0">
                        <Link href={`/parts/${p.slug}`} className="font-semibold text-ink-900 hover:text-accent-700">{p.title}</Link>
                        <p className="mt-0.5 font-mono text-xs text-ink-500">{p.oemNumbers[0]}</p>
                        {l.issue && (
                          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-warn-600">
                            <TriangleAlert className="size-4" />
                            {l.issue === "OUT_OF_STOCK" ? "This part is no longer available" : `Only ${l.available} available — quantity reduced`}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-4 text-sm">
                          <div className="flex items-center rounded-lg ring-1 ring-ink-200">
                            <button className="grid size-8 place-items-center text-ink-600 disabled:text-ink-300" disabled={l.qty <= 1} onClick={() => setQty(p.id, l.qty - 1)} aria-label="Decrease quantity"><Minus className="size-3.5" /></button>
                            <span className="w-8 text-center font-semibold">{l.qty}</span>
                            <button className="grid size-8 place-items-center text-ink-600 disabled:text-ink-300" disabled={l.qty >= l.available} onClick={() => setQty(p.id, l.qty + 1)} aria-label="Increase quantity"><Plus className="size-3.5" /></button>
                          </div>
                          <button onClick={() => toggleWishlist(p.id)} className="flex items-center gap-1 text-ink-500 hover:text-ink-900"><Heart className={`size-4 ${inWishlist(p.id) ? "fill-accent-600 text-accent-600" : ""}`} /> Save</button>
                          <button onClick={() => removeFromCart(p.id)} className="flex items-center gap-1 text-ink-500 hover:text-danger-600"><Trash2 className="size-4" /> Remove</button>
                        </div>
                      </div>
                      <div className="col-span-2 text-right sm:col-span-1">
                        <p className="text-lg font-bold text-ink-900">{formatPrice(l.lineCents)}</p>
                        {l.qty > 1 && <p className="text-xs text-ink-500">{formatPrice(l.unitCents)} each</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <aside className="lg:sticky lg:top-40 lg:self-start">
        <OrderSummary quote={quote}>
          <ButtonLink href="/checkout" size="lg" className={`w-full ${hasIssues || quote.subtotal === 0 ? "pointer-events-none opacity-50" : ""}`} aria-disabled={hasIssues}>
            Continue to checkout
          </ButtonLink>
          {hasIssues && <p className="mt-2 text-xs text-warn-600">Remove unavailable items to continue.</p>}
        </OrderSummary>
      </aside>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="grid animate-pulse gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="h-8 w-56 rounded bg-ink-200" />
        {[0, 1].map((i) => <div key={i} className="h-36 rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200" />)}
      </div>
      <div className="h-72 rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200" />
    </div>
  );
}
