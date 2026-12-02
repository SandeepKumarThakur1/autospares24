import { formatPrice } from "@/lib/money";
import type { CartQuote } from "@/server/pricing";

export function OrderSummary({ quote, children }: { quote: CartQuote; children?: React.ReactNode }) {
  const rows: [string, number][] = [
    ["Parts", quote.subtotal],
    [`Delivery (${quote.sellerCount} ${quote.sellerCount === 1 ? "seller" : "sellers"})`, quote.shipping],
    ["Service fee", quote.serviceFee],
  ];
  return (
    <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
      <h2 className="text-lg font-bold text-ink-900">Summary</h2>
      <dl className="mt-4 space-y-2.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between"><dt className="text-ink-600">{k}</dt><dd className="font-medium text-ink-900">{formatPrice(v)}</dd></div>
        ))}
      </dl>
      <div className="mt-4 flex items-baseline justify-between border-t border-ink-100 pt-4">
        <span className="font-bold text-ink-900">Total</span>
        <span className="text-2xl font-extrabold text-ink-900">{formatPrice(quote.total)}</span>
      </div>
      <p className="mt-1 flex justify-between text-xs text-ink-500"><span>Includes VAT</span><span>{formatPrice(quote.vat)}</span></p>
      {children && <div className="mt-5">{children}</div>}
      <p className="mt-4 text-xs text-ink-400">Prices and stock are re-checked on the server at every step.</p>
    </div>
  );
}
