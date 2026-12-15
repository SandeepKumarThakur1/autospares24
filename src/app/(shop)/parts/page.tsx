import Link from "next/link";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "@/components/icons";
import type { Metadata } from "next";
import { ProductRow } from "@/components/product/product-card";
import { AutoSubmitForm } from "@/components/parts/auto-submit-form";
import { FiltersPanel } from "@/components/parts/filters-panel";
import { PartRequestForm } from "@/components/parts/part-request-form";
import { Checkbox } from "@/components/ui/field";
import { getCurrentVehicle } from "@/server/current-vehicle";
import { getCategoryBySlug, getCategoryTree, searchProducts, type SortKey } from "@/server/catalog";
import { countryNames } from "@/data/sellers";
import { conditionLabel, fuelLabel, gearboxLabel, cn } from "@/lib/utils";
import type { ProductCondition } from "@/data/types";

export const metadata: Metadata = { title: "Parts" };

const sorts: [SortKey, string][] = [
  ["relevance", "Relevance"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["newest", "Newest"],
  ["popular", "Popular"],
];

const arr = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => (v && /^\d{1,6}$/.test(v) ? Number(v) : undefined);

export default async function PartsPage(props: PageProps<"/parts">) {
  const sp = await props.searchParams;
  const vehicle = await getCurrentVehicle();
  const ignoreVehicle = one(sp.all) === "1";

  const q = one(sp.q)?.slice(0, 100) ?? "";
  const categorySlug = one(sp.category);
  const condition = arr(sp.condition).filter((c): c is ProductCondition => c in conditionLabel);
  const country = arr(sp.country).filter((c) => c in countryNames);
  const fuel = arr(sp.fuel).filter((f) => f in fuelLabel);
  const gearbox = arr(sp.gearbox).filter((g) => g in gearboxLabel);
  const sortParam = one(sp.sort) as SortKey | undefined;
  const sort = sorts.some(([k]) => k === sortParam) ? sortParam! : "relevance";
  const minPrice = num(one(sp.min));
  const maxPrice = num(one(sp.max));
  const inStock = one(sp.stock) === "1";
  const warranty = one(sp.warranty) === "1";
  const page = num(one(sp.page)) ?? 1;

  const [result, category, tree] = await Promise.all([searchProducts({
    q, variantId: ignoreVehicle ? null : vehicle?.variant.id, category: categorySlug, condition, country, fuel, gearbox,
    minPrice, maxPrice, inStock, warranty, sort, page,
  }), getCategoryBySlug(categorySlug), getCategoryTree()]);

  const root = category?.parentId ? tree.find((c) => c.id === category.parentId) : category;

  // Build a URL that keeps current params but overrides some
  const base = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) for (const x of arr(v as string | string[] | undefined)) base.append(k, x);
  const href = (over: Record<string, string | null>) => {
    const u = new URLSearchParams(base);
    u.delete("page");
    for (const [k, v] of Object.entries(over)) (v === null ? u.delete(k) : u.set(k, v));
    const s = u.toString();
    return s ? `/parts?${s}` : "/parts";
  };

  const title = category?.name ?? (q ? `Results for “${q}”` : "All parts");
  const activeFilters = condition.length + country.length + fuel.length + gearbox.length + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0) + (inStock ? 1 : 0) + (warranty ? 1 : 0);

  return (
    <div className="container-page py-6">
      <nav className="mb-3 flex items-center gap-1.5 text-sm text-ink-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink-900">Home</Link> /
        <Link href="/parts" className="hover:text-ink-900">Parts</Link>
        {root && root.id !== category?.id && <> / <Link href={href({ category: root.slug })} className="hover:text-ink-900">{root.name}</Link></>}
        {category && <> / <span className="text-ink-900">{category.name}</span></>}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-500">
            <span className="font-semibold text-ink-900">{result.total.toLocaleString("en")}</span> parts
            {vehicle && !ignoreVehicle ? <> compatible with <span className="font-semibold text-ok-600">{vehicle.label}</span></> : null}
            {vehicle && (
              <Link href={href({ all: ignoreVehicle ? null : "1" })} className="ml-2 font-semibold text-info-600 hover:underline">
                {ignoreVehicle ? "Show only compatible" : "Show all vehicles"}
              </Link>
            )}
          </p>
        </div>
      </div>

      <AutoSubmitForm className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* keep non-filter params */}
        {q && <input type="hidden" name="q" value={q} />}
        {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
        {ignoreVehicle && <input type="hidden" name="all" value="1" />}

        <aside className="min-w-0">
          <FiltersPanel count={activeFilters} total={result.total}>
          <div className="rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200 max-lg:rounded-none max-lg:ring-0">
            <div className="flex items-center justify-between px-4 py-3 font-semibold text-ink-900">
              <span className="flex items-center gap-2 max-lg:invisible"><SlidersHorizontal className="size-4" /> Filters {activeFilters > 0 && <span className="rounded-full bg-accent-600 px-2 text-xs text-white">{activeFilters}</span>}</span>
              {activeFilters > 0 && <Link href={href({ condition: null, country: null, fuel: null, gearbox: null, min: null, max: null, stock: null, warranty: null })} className="text-xs font-semibold text-info-600">Clear all</Link>}
            </div>
            <div className="divide-y divide-ink-100 border-t border-ink-100">
              <FilterGroup title="Categories">
                <ul className="space-y-0.5 text-sm">
                  <li><Link href={href({ category: null })} className={cn("block rounded px-2 py-1 hover:bg-ink-50", !category && "font-semibold text-accent-700")}>All categories</Link></li>
                  {tree.map((c) => {
                    const open = root?.id === c.id;
                    return (
                      <li key={c.id}>
                        <Link href={href({ category: c.slug })} className={cn("block rounded px-2 py-1 hover:bg-ink-50", category?.id === c.id && "font-semibold text-accent-700")}>{c.name}</Link>
                        {open && (
                          <ul className="ml-3 border-l border-ink-100 pl-2">
                            {c.children.map((s) => (
                              <li key={s.id}><Link href={href({ category: s.slug })} className={cn("block rounded px-2 py-1 text-ink-600 hover:bg-ink-50", category?.id === s.id && "font-semibold text-accent-700")}>{s.name}</Link></li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </FilterGroup>
              <FilterGroup title="Availability">
                <Checkbox name="stock" value="1" defaultChecked={inStock} label="In stock only" />
                <Checkbox name="warranty" value="1" defaultChecked={warranty} label="With warranty" />
              </FilterGroup>
              <FilterGroup title="Condition">
                {Object.entries(conditionLabel).map(([k, l]) => <Checkbox key={k} name="condition" value={k} defaultChecked={condition.includes(k as ProductCondition)} label={l} />)}
              </FilterGroup>
              <FilterGroup title="Price (€)">
                <div className="flex items-center gap-2">
                  <input name="min" type="number" min={0} defaultValue={minPrice} placeholder="From" className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm" aria-label="Minimum price" />
                  <span className="text-ink-400">–</span>
                  <input name="max" type="number" min={0} defaultValue={maxPrice} placeholder="To" className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm" aria-label="Maximum price" />
                </div>
              </FilterGroup>
              <FilterGroup title="Fuel type">
                {Object.entries(fuelLabel).map(([k, l]) => <Checkbox key={k} name="fuel" value={k} defaultChecked={fuel.includes(k)} label={l} />)}
              </FilterGroup>
              <FilterGroup title="Gearbox">
                {Object.entries(gearboxLabel).map(([k, l]) => <Checkbox key={k} name="gearbox" value={k} defaultChecked={gearbox.includes(k)} label={l} />)}
              </FilterGroup>
              <FilterGroup title="Seller location">
                {Object.entries(countryNames).map(([k, l]) => <Checkbox key={k} name="country" value={k} defaultChecked={country.includes(k)} label={l} />)}
              </FilterGroup>
              <div className="hidden p-4 lg:block"><button className="h-10 w-full rounded-lg bg-ink-900 text-sm font-semibold text-white hover:bg-ink-800">Apply filters</button></div>
            </div>
          </div>
          </FiltersPanel>
        </aside>

        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {q && <Chip href={href({ q: null })}>“{q}”</Chip>}
              {category && <Chip href={href({ category: null })}>{category.name}</Chip>}
              {condition.map((c) => <Chip key={c} href={href({ condition: null })}>{conditionLabel[c]}</Chip>)}
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-500">
              Sort by
              <select name="sort" defaultValue={sort} className="h-9 rounded-lg border border-ink-200 bg-white px-2 text-sm font-medium text-ink-900">
                {sorts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
          </div>

          {result.items.length === 0 ? (
            <div className="space-y-4">
              <div className="rounded-[var(--radius-card)] bg-white p-8 text-center ring-1 ring-ink-200">
                <p className="text-lg font-bold text-ink-900">No parts found</p>
                <p className="mt-1 text-ink-500">Try removing some filters{vehicle && !ignoreVehicle ? ", or search all vehicles" : ""}.</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {activeFilters > 0 && <Link href={href({ condition: null, country: null, fuel: null, gearbox: null, min: null, max: null, stock: null, warranty: null })} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-ink-200 hover:ring-ink-400">Clear filters</Link>}
                  {vehicle && !ignoreVehicle && <Link href={href({ all: "1" })} className="rounded-lg px-4 py-2 text-sm font-semibold ring-1 ring-ink-200 hover:ring-ink-400">Search all vehicles</Link>}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {result.items.map((p) => (
                <ProductRow key={p.id} product={p} vehicleId={vehicle?.variant.id} vehicleLabel={vehicle?.label} />
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-center gap-1" aria-label="Pagination">
              <PageLink href={href({ page: String(result.page - 1) })} disabled={result.page <= 1} label="Previous"><ChevronLeft className="size-4" /></PageLink>
              {Array.from({ length: result.totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === result.totalPages || Math.abs(n - result.page) <= 2)
                .map((n, i, all) => (
                  <span key={n} className="flex items-center gap-1">
                    {i > 0 && n - all[i - 1] > 1 && <span className="px-1 text-ink-400">…</span>}
                    <PageLink href={href({ page: String(n) })} active={n === result.page} label={`Page ${n}`}>{n}</PageLink>
                  </span>
                ))}
              <PageLink href={href({ page: String(result.page + 1) })} disabled={result.page >= result.totalPages} label="Next"><ChevronRight className="size-4" /></PageLink>
            </nav>
          )}
        </section>
      </AutoSubmitForm>
      {/* Rendered outside the filter form — forms cannot be nested */}
      {result.items.length === 0 && (
        <div className="mt-4 lg:ml-[304px]">
          <PartRequestForm defaultQuery={q || category?.name} vehicle={vehicle?.label} />
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-2 px-4 py-4">
      <legend className="mb-2 text-sm font-semibold text-ink-900">{title}</legend>
      {children}
    </fieldset>
  );
}

function Chip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm text-ink-800 ring-1 ring-ink-200 hover:ring-ink-400">
      {children} <X className="size-3.5 text-ink-400" />
    </Link>
  );
}

function PageLink({ href, children, active, disabled, label }: { href: string; children: React.ReactNode; active?: boolean; disabled?: boolean; label: string }) {
  if (disabled) return <span className="grid size-9 place-items-center rounded-lg text-ink-300" aria-hidden>{children}</span>;
  return (
    <Link href={href} aria-label={label} aria-current={active ? "page" : undefined}
      className={cn("grid size-9 place-items-center rounded-lg text-sm font-semibold", active ? "bg-ink-900 text-white" : "bg-white text-ink-700 ring-1 ring-ink-200 hover:ring-ink-400")}>
      {children}
    </Link>
  );
}
