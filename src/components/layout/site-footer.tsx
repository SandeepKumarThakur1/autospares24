import Link from "next/link";
import { Logo } from "./logo";
import { getRootCategories, getMakes } from "@/server/catalog";
import { NewsletterForm } from "./newsletter-form";

const cols = [
  { title: "Marketplace", links: [["All parts", "/parts"], ["Sell your parts", "/sell"], ["Saved parts", "/wishlist"], ["My account", "/login"]] },
  { title: "Help", links: [["Delivery", "/help/delivery"], ["Payment", "/help/payment"], ["Returns & warranty", "/help/returns-warranty"], ["FAQ", "/help/faq"], ["Contacts", "/help/contacts"]] },
  { title: "Company", links: [["About us", "/help/about"], ["Terms & conditions", "/help/terms"], ["Privacy policy", "/help/privacy"], ["Seller portal", "/seller"], ["Admin", "/admin"]] },
];

export async function SiteFooter() {
  const [makes, roots] = await Promise.all([getMakes(), getRootCategories()]);
  const popular = makes.filter((m) => m.popular).slice(0, 10);
  return (
    <footer className="mt-auto bg-ink-950 text-ink-300">
      <div className="border-b border-ink-800">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-5 text-xs font-semibold tracking-wider text-ink-400 uppercase">
          <span>Card payments</span><span>Bank transfer</span><span>Secure checkout</span><span>Tracked delivery</span><span>14-day returns</span>
        </div>
      </div>
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.4fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
            Used, new and refurbished car parts from verified sellers — matched to your exact vehicle. Open 24/7 at autospares24.com.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold text-white">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="text-sm font-semibold text-white">Newsletter</h3>
          <p className="mt-4 text-sm text-ink-400">New parts for your car and marketplace news.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="container-page border-t border-ink-800 py-6">
        <p className="text-xs font-semibold tracking-wider text-ink-500 uppercase">Popular makes</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {popular.map((m) => (
            <Link key={m.id} href={`/parts?q=${encodeURIComponent(m.name)}`} className="hover:text-white">{m.name} parts</Link>
          ))}
        </div>
        <p className="mt-3 text-xs font-semibold tracking-wider text-ink-500 uppercase">Categories</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {roots.map((c) => (
            <Link key={c.id} href={`/parts?category=${c.slug}`} className="hover:text-white">{c.name}</Link>
          ))}
        </div>
      </div>
      <div className="border-t border-ink-800">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-ink-500">
          <span>© {new Date().getFullYear()} Auto Spares 24 · autospares24.com</span>
          <span>Prices include VAT unless stated otherwise.</span>
        </div>
      </div>
    </footer>
  );
}
