import Link from "next/link";
import { ShieldCheck, Truck, RotateCcw, Clock } from "@/components/icons";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";
import { HeaderActions } from "./header-actions";
import { getRootCategories } from "@/server/catalog";
import { getCurrentUser } from "@/server/auth/session";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const [cats, user] = await Promise.all([getRootCategories(), getCurrentUser()]);
  return (
    <header className="sticky top-0 z-40">
      <div className="hidden bg-ink-950 text-[13px] text-ink-300 lg:block">
        <div className="container-page flex h-9 items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><Clock className="size-3.5 text-accent-500" /> Order online 24/7</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-accent-500" /> Buyer protection</span>
            <span className="flex items-center gap-1.5"><RotateCcw className="size-3.5 text-accent-500" /> 14-day returns</span>
            <span className="flex items-center gap-1.5"><Truck className="size-3.5 text-accent-500" /> Delivery across the EU</span>
          </div>
          <nav className="flex items-center gap-5">
            <Link href="/help/delivery" className="hover:text-white">Delivery</Link>
            <Link href="/help/returns-warranty" className="hover:text-white">Returns & warranty</Link>
            <Link href="/help/contacts" className="hover:text-white">Contacts</Link>
            <Link href="/sell" className="font-semibold text-accent-500 hover:text-accent-100">Sell your parts</Link>
          </nav>
        </div>
      </div>
      <div className="bg-ink-900">
        <div className="container-page flex flex-wrap items-center gap-x-2 gap-y-3 py-3 sm:gap-x-4 md:h-[68px] md:flex-nowrap md:py-0 lg:gap-8">
          <MobileMenu categories={cats.map((c) => ({ name: c.name, slug: c.slug }))} userName={user ? user.firstName : null} />
          <Logo className="shrink-0" compact />
          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            <SearchBox />
          </div>
          <div className="ml-auto md:ml-0"><HeaderActions userName={user ? user.firstName : null} /></div>
        </div>
      </div>
      <div className="hidden border-b border-ink-200 bg-white lg:block">
        <nav className="container-page scrollbar-none flex h-11 items-center gap-1 overflow-x-auto text-sm" aria-label="Categories">
          <Link href="/parts" className="rounded-md px-3 py-1.5 font-semibold text-ink-900 hover:bg-ink-50">All parts</Link>
          {cats.map((c) => (
            <Link key={c.id} href={`/parts?category=${c.slug}`} className="rounded-md px-3 py-1.5 whitespace-nowrap text-ink-600 hover:bg-ink-50 hover:text-ink-900">
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
