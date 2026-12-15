"use client";

import { useEffect, useState } from "react";
import { Heart } from "@/components/icons";
import { useStore } from "@/components/cart/store-provider";
import { ProductCard } from "@/components/product/product-card";
import { ButtonLink } from "@/components/ui/button";
import type { ProductListItem } from "@/server/catalog";

export function WishlistView() {
  const { wishlist, ready } = useStore();
  const [items, setItems] = useState<ProductListItem[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!wishlist.length) return setItems([]);
    fetch(`/api/products?ids=${wishlist.join(",")}`).then((r) => r.json()).then(setItems).catch(() => setItems([]));
  }, [wishlist, ready]);

  if (!items) return <div className="mt-6 grid animate-pulse gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-80 rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200" />)}</div>;
  if (!items.length)
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-ink-100 text-ink-500"><Heart className="size-7" /></span>
        <p className="mt-5 text-lg font-bold text-ink-900">No saved parts yet</p>
        <p className="mt-1 text-ink-500">Tap the heart on any part to keep it here.</p>
        <ButtonLink href="/parts" className="mt-6">Browse parts</ButtonLink>
      </div>
    );
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
