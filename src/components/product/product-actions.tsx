"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Check } from "@/components/icons";
import { useStore } from "@/components/cart/store-provider";
import { cn } from "@/lib/utils";

export function WishlistButton({ productId, className, withLabel = false }: { productId: string; className?: string; withLabel?: boolean }) {
  const { inWishlist, toggleWishlist, ready } = useStore();
  const saved = ready && inWishlist(productId);
  return (
    <button
      type="button"
      onClick={() => toggleWishlist(productId)}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save part"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg transition",
        withLabel ? "h-11 px-4 text-sm font-semibold ring-1 ring-ink-200 hover:ring-ink-400" : "size-9 text-ink-500 hover:bg-ink-100 hover:text-ink-900",
        saved && "text-accent-600 hover:text-accent-700",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", saved && "fill-current")} />
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}

export function AddToCartButton({
  productId,
  disabled,
  compact = false,
  buyNow = false,
  className,
}: {
  productId: string;
  disabled?: boolean;
  compact?: boolean;
  buyNow?: boolean;
  className?: string;
}) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);
  const router = useRouter();
  function onClick() {
    addToCart(productId);
    if (buyNow) return router.push("/cart");
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }
  if (compact)
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label="Add to cart"
        className={cn("grid size-9 place-items-center rounded-lg bg-ink-900 text-white transition hover:bg-accent-600 disabled:bg-ink-200", className)}
      >
        {added ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
      </button>
    );
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold transition disabled:bg-ink-200 disabled:text-ink-500",
        buyNow ? "bg-ink-900 text-white hover:bg-ink-800" : "bg-accent-600 text-white hover:bg-accent-700",
        className,
      )}
    >
      {added ? <Check className="size-4" /> : !buyNow && <ShoppingCart className="size-4" />}
      {disabled ? "Out of stock" : buyNow ? "Buy now" : added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
