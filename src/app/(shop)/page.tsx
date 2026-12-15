import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, Car, ShieldCheck, Truck, Search, MousePointerClick, PackageCheck } from "@/components/icons";
import { VehicleSelector } from "@/components/vehicle/vehicle-selector";
import { ProductCard } from "@/components/product/product-card";
import { CategoryIcon } from "@/components/product/category-icon";
import { BrakeDrawing } from "@/components/graphics/brake-drawing";
import { ButtonLink } from "@/components/ui/button";
import { selectVehicleFromForm } from "@/server/actions/vehicle";
import { getCurrentVehicle } from "@/server/current-vehicle";
import { countCompatible, getCatalogueStats, getCategoryTree, getMakes, getPopularVehicles, getRecentProducts } from "@/server/catalog";

export default async function HomePage() {
  const vehicle = await getCurrentVehicle();
  const [stats, makes, cats, popular, recent] = await Promise.all([
    getCatalogueStats(),
    getMakes(),
    getCategoryTree(),
    getPopularVehicles(8),
    getRecentProducts(8),
  ]);
  const popularMakes = makes.filter((m) => m.popular);
  const byLetter = makes.reduce<Record<string, string[]>>((acc, m) => {
    const l = m.name[0].normalize("NFD")[0].toUpperCase();
    (acc[l] ??= []).push(m.name);
    return acc;
  }, {});
  const example = popular[0];
  const exampleCount = example ? await countCompatible(example.variant.id) : 0;

  return (
    <>
      {/* ── Hero ───────────────────────────────── */}
      <section className="grid-lines relative overflow-hidden bg-ink-900 text-white">
        <BrakeDrawing className="pointer-events-none absolute -top-24 -right-40 hidden w-[680px] text-white/70 md:block lg:-right-24" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-ink-900 via-ink-900/95 to-transparent" />
        <div className="container-page relative grid gap-10 py-16 lg:grid-cols-[1.35fr_1fr] lg:py-20">
          <div>
            <p className="eyebrow flex items-center gap-3 text-accent-500">
              <span className="h-px w-8 bg-accent-600" /> Car parts online · open 24/7
            </p>
            <h1 className="mt-5 max-w-2xl text-[44px] leading-[0.98] font-extrabold md:text-[72px]">
              Find the right part <span className="text-accent-500">for your vehicle.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-300">
              {stats.products.toLocaleString("en")} parts from {stats.sellers} verified sellers, matched to your exact make, model, generation and engine.
            </p>
          </div>
          <div className="hidden self-end rounded-md bg-ink-900/80 p-6 ring-1 ring-white/15 backdrop-blur lg:block">
            <p className="eyebrow text-ink-400">How fit-check works</p>
            {example && (
              <>
                <div className="mt-4 flex flex-wrap items-center gap-1.5 text-sm">
                  {[example.make.name, example.model.name, example.generation.code, example.variant.name].map((s, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">{s}</span>
                      {i < 3 && <span className="text-accent-500">›</span>}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-4 rounded-md bg-white p-4 text-ink-900">
                  <span className="grid size-11 place-items-center rounded-lg bg-ok-50 text-ok-600"><BadgeCheck className="size-6" /></span>
                  <div>
                    <p className="text-2xl font-extrabold">{exampleCount} parts</p>
                    <p className="text-sm text-ink-500">confirmed compatible — nothing else is shown</p>
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="lg:col-span-2">
            <VehicleSelector />
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-300">
              <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent-500" /> Buyer protection</span>
              <span className="flex items-center gap-2"><Truck className="size-4 text-accent-500" /> Tracked delivery across the EU</span>
              <span className="flex items-center gap-2"><Lock className="size-4 text-accent-500" /> Secure payments</span>
              {vehicle && (
                <Link href="/parts" className="flex items-center gap-2 font-semibold text-white hover:text-accent-500">
                  <Car className="size-4" /> Continue with {vehicle.label} <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Popular vehicles ──────────────────── */}
      <section className="container-page py-16">
        <SectionHead title="Popular vehicles" sub="One click to see every part that fits." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((v) => (
            <form key={v.variant.id} action={selectVehicleFromForm}>
              <input type="hidden" name="variantId" value={v.variant.id} />
              <button className="group flex w-full items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 text-left ring-1 ring-ink-200 transition hover:ring-ink-900">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-ink-100 text-sm font-extrabold text-ink-700 group-hover:bg-ink-900 group-hover:text-white">
                  {v.make.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink-900">{v.make.name} {v.model.name}</span>
                  <span className="block truncate text-sm text-ink-500">{v.generation.code} · {v.variant.name}</span>
                </span>
                <ArrowRight className="ml-auto size-4 shrink-0 text-ink-300 group-hover:text-ink-900" />
              </button>
            </form>
          ))}
        </div>
      </section>

      {/* ── Makes ─────────────────────────────── */}
      <section className="border-y border-ink-200 bg-white">
        <div className="container-page py-16">
          <SectionHead title="Search by make" />
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {popularMakes.map((m) => (
              <Link key={m.id} href={`/parts?q=${encodeURIComponent(m.name)}`} className="flex flex-col items-center gap-2 rounded-lg px-2 py-4 ring-1 ring-ink-200 transition hover:bg-ink-50 hover:ring-ink-400">
                <span className="grid size-11 place-items-center rounded-full bg-ink-900 text-sm font-extrabold text-white">{m.name.slice(0, 2).toUpperCase()}</span>
                <span className="truncate text-xs font-semibold text-ink-800">{m.name}</span>
              </Link>
            ))}
          </div>
          <details className="group mt-6">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink-900 hover:text-accent-700">
              All makes A–Z <ArrowRight className="size-4 transition group-open:rotate-90" />
            </summary>
            <div className="mt-6 columns-2 gap-8 sm:columns-4 lg:columns-6">
              {Object.entries(byLetter).sort().map(([letter, names]) => (
                <div key={letter} className="mb-5 break-inside-avoid">
                  <p className="text-lg font-extrabold text-ink-900">{letter}</p>
                  {names.map((n) => (
                    <Link key={n} href={`/parts?q=${encodeURIComponent(n)}`} className="block py-0.5 text-sm text-ink-600 hover:text-accent-700">{n}</Link>
                  ))}
                </div>
              ))}
            </div>
          </details>
        </div>
      </section>

      {/* ── Categories ────────────────────────── */}
      <section className="container-page py-16">
        <SectionHead title="Search by category" link={{ href: "/parts", label: "All parts" }} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <div key={c.id} className="flex gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200 transition hover:ring-ink-300">
              <Link href={`/parts?category=${c.slug}`} className="grid size-16 shrink-0 place-items-center rounded-md bg-ink-50 text-ink-700 ring-1 ring-ink-100 hover:text-accent-600">
                <CategoryIcon icon={c.icon} className="size-8" />
              </Link>
              <div className="min-w-0">
                <Link href={`/parts?category=${c.slug}`} className="font-semibold text-ink-900 hover:text-accent-700">{c.name}</Link>
                <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-500">
                  {c.children.map((s) => (
                    <li key={s.id}><Link href={`/parts?category=${s.slug}`} className="hover:text-ink-900">{s.name}</Link></li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Recent ────────────────────────────── */}
      <section className="container-page pb-14">
        <SectionHead title="Recently listed" link={{ href: "/parts?sort=newest", label: "See all new parts" }} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((p) => (
            <ProductCard key={p.id} product={p} vehicleId={vehicle?.variant.id} vehicleLabel={vehicle?.label} />
          ))}
        </div>
      </section>

      {/* ── How it works + trust ──────────────── */}
      <section className="border-t border-ink-200 bg-white">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900">Select your vehicle. See parts that fit. Buy the correct one.</h2>
            <ol className="mt-8 space-y-6">
              {[
                [Car, "Select your vehicle", "Make, model, generation and engine — four quick steps."],
                [Search, "See compatible parts only", "Every listing is linked to the exact variants it fits."],
                [MousePointerClick, "Buy with confidence", "Secure checkout, buyer protection and 14-day returns."],
              ].map(([Icon, t, d], i) => {
                const I = Icon as typeof Car;
                return (
                  <li key={i} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-accent-50 text-accent-700"><I className="size-5" /></span>
                    <div>
                      <p className="font-semibold text-ink-900">{i + 1}. {t as string}</p>
                      <p className="text-ink-500">{d as string}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [BadgeCheck, "Verified sellers", "Every seller is checked before they can list parts."],
              [Lock, "Secure payments", "Payments are confirmed by the payment provider, never by the browser."],
              [Car, "Compatibility matching", "Structured vehicle data — not free-text guesses."],
              [ShieldCheck, "Buyer protection", "Your money is protected until the part arrives."],
              [Truck, "Delivery & returns", "Tracked delivery and a 14-day return window."],
              [PackageCheck, "Tested parts", "Sellers describe condition, mileage and donor vehicle."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Car;
              return (
                <div key={t as string} className="rounded-[var(--radius-card)] bg-ink-50 p-5 ring-1 ring-ink-100">
                  <I className="size-6 text-accent-600" />
                  <p className="mt-3 font-semibold text-ink-900">{t as string}</p>
                  <p className="mt-1 text-sm text-ink-500">{d as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Sell CTA ──────────────────────────── */}
      <section className="container-page py-16">
        <div className="grid-lines flex flex-col items-start justify-between gap-6 rounded-lg bg-ink-900 p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">Dismantler or parts seller?</h2>
            <p className="mt-2 max-w-xl text-ink-300">List your stock with structured vehicle compatibility and reach buyers across Europe.</p>
          </div>
          <ButtonLink href="/sell" size="lg">Start selling <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </section>
    </>
  );
}

function SectionHead({ title, sub, link }: { title: string; sub?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b border-ink-200 pb-4">
      <div>
        <span className="mb-3 block h-1 w-10 bg-accent-600" />
        <h2 className="text-3xl font-extrabold text-ink-900">{title}</h2>
        {sub && <p className="mt-1.5 max-w-xl text-ink-500">{sub}</p>}
      </div>
      {link && (
        <Link href={link.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink-900 hover:text-accent-700">
          {link.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
