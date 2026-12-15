"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronRight, User, Heart, ShoppingCart, Store } from "@/components/icons";
import { Logo } from "./logo";

interface Props {
  categories: { name: string; slug: string }[];
  userName: string | null;
}

/** Slide-in navigation for phones and tablets. */
export function MobileMenu({ categories, userName }: Props) {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const link = "flex items-center justify-between rounded-lg px-3 py-3 text-[15px] text-ink-800 hover:bg-ink-50";
  return (
    <>
      <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-white hover:bg-ink-800 lg:hidden" aria-label="Open menu" aria-expanded={open}>
        <Menu className="size-6" />
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-ink-950/60" onClick={() => setOpen(false)} aria-label="Close menu" />
          <nav className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-lift">
            <div className="flex h-16 items-center justify-between bg-ink-900 px-4">
              <Logo compact />
              <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-lg text-white hover:bg-ink-800" aria-label="Close menu">
                <X className="size-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="grid grid-cols-3 gap-2 pb-3">
                {[
                  { href: userName ? "/account" : "/login", label: userName ? "Account" : "Sign in", Icon: User },
                  { href: "/wishlist", label: "Saved", Icon: Heart },
                  { href: "/cart", label: "Cart", Icon: ShoppingCart },
                ].map(({ href, label, Icon }) => (
                  <Link key={href} href={href} className="flex flex-col items-center gap-1 rounded-lg bg-ink-50 py-3 text-xs font-semibold text-ink-800">
                    <Icon className="size-5" /> {label}
                  </Link>
                ))}
              </div>
              {userName && <p className="px-3 pb-2 text-sm text-ink-500">Signed in as <span className="font-semibold text-ink-900">{userName}</span></p>}
              <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-ink-400 uppercase">Shop by category</p>
              <Link href="/parts" className={link}><span className="font-semibold">All parts</span><ChevronRight className="size-4 text-ink-300" /></Link>
              {categories.map((c) => (
                <Link key={c.slug} href={`/parts?category=${c.slug}`} className={link}>{c.name}<ChevronRight className="size-4 text-ink-300" /></Link>
              ))}
              <p className="px-3 pt-4 pb-1 text-xs font-semibold tracking-wider text-ink-400 uppercase">Help</p>
              {[["Delivery", "/help/delivery"], ["Returns & warranty", "/help/returns-warranty"], ["Payment", "/help/payment"], ["FAQ", "/help/faq"], ["Contacts", "/help/contacts"]].map(([l, h]) => (
                <Link key={h} href={h} className={link}>{l}<ChevronRight className="size-4 text-ink-300" /></Link>
              ))}
            </div>
            <div className="border-t border-ink-100 p-3">
              <Link href="/sell" className="flex items-center justify-center gap-2 rounded-lg bg-accent-600 py-3 font-semibold text-white"><Store className="size-4" /> Sell your parts</Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
