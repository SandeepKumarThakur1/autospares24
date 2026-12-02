"use client";

import { useEffect, useState } from "react";
import type { CartQuote, DeliveryMethod } from "@/server/pricing";
import type { CartItem } from "./store-provider";

/** Asks the server to price the cart. The client never computes totals itself. */
export function useQuote(items: CartItem[], ready: boolean, delivery: DeliveryMethod = "standard") {
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(items) + delivery;

  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, delivery }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((q: CartQuote) => {
        setQuote(q);
        setError(null);
      })
      .catch((e) => e?.name !== "AbortError" && setError("Could not load prices. Please try again."))
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);

  return { quote, loading, error };
}
