"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Cart and wishlist live in localStorage for guests. Only product ids and
// quantities are stored — prices always come from the server (/api/cart/quote).
// TODO (Stage 4): persist to Cart / Wishlist tables for signed-in customers.

export interface CartItem {
  productId: string;
  qty: number;
}

interface StoreValue {
  ready: boolean;
  cart: CartItem[];
  cartCount: number;
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  inWishlist: (productId: string) => boolean;
}

const StoreContext = createContext<StoreValue | null>(null);
const CART_KEY = "as24_cart_v1";
const WISH_KEY = "as24_wishlist_v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep in memory only */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    setCart(read<CartItem[]>(CART_KEY, []));
    setWishlist(read<string[]>(WISH_KEY, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) write(CART_KEY, cart);
  }, [cart, ready]);
  useEffect(() => {
    if (ready) write(WISH_KEY, wishlist);
  }, [wishlist, ready]);

  const addToCart = useCallback((productId: string, qty = 1) => {
    setCart((c) => {
      const found = c.find((i) => i.productId === productId);
      if (found) return c.map((i) => (i.productId === productId ? { ...i, qty: Math.min(20, i.qty + qty) } : i));
      return [...c, { productId, qty }];
    });
  }, []);
  const setQty = useCallback((productId: string, qty: number) => {
    setCart((c) => c.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)));
  }, []);
  const removeFromCart = useCallback((productId: string) => setCart((c) => c.filter((i) => i.productId !== productId)), []);
  const clearCart = useCallback(() => setCart([]), []);
  const toggleWishlist = useCallback(
    (productId: string) => setWishlist((w) => (w.includes(productId) ? w.filter((x) => x !== productId) : [...w, productId])),
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      cart,
      cartCount: cart.reduce((s, i) => s + i.qty, 0),
      addToCart,
      setQty,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      inWishlist: (id) => wishlist.includes(id),
    }),
    [ready, cart, wishlist, addToCart, setQty, removeFromCart, clearCart, toggleWishlist],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
