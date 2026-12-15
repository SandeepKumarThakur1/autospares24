"use client";

import Link from "next/link";
import { Heart, ShoppingCart, User } from "@/components/icons";
import { useStore } from "@/components/cart/store-provider";

function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-accent-600 px-1 text-[11px] leading-5 font-bold text-white">
      {n > 99 ? "99+" : n}
    </span>
  );
}

export function HeaderActions({ userName }: { userName: string | null }) {
  const { cartCount, wishlist, ready } = useStore();
  const item = "relative flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-ink-300 transition hover:text-white sm:px-2.5";
  return (
    <nav className="flex items-center gap-1" aria-label="Account">
      <Link href={userName ? "/account" : "/login"} className={item}>
        <User className="size-5" />
        <span className="hidden max-w-20 truncate text-[11px] font-medium lg:block">{userName ? `Hi, ${userName}` : "Sign in"}</span>
      </Link>
      <Link href="/wishlist" className={`${item} max-[380px]:hidden`}>
        <Heart className="size-5" />
        <span className="hidden text-[11px] font-medium lg:block">Saved</span>
        {ready && <Count n={wishlist.length} />}
      </Link>
      <Link href="/cart" className={item}>
        <ShoppingCart className="size-5" />
        <span className="hidden text-[11px] font-medium lg:block">Cart</span>
        {ready && <Count n={cartCount} />}
      </Link>
    </nav>
  );
}
