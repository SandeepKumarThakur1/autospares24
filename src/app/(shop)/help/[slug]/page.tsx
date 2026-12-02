import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { infoPages } from "@/data/pages";
import { cn } from "@/lib/utils";

export async function generateMetadata(props: PageProps<"/help/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: infoPages.find((p) => p.slug === slug)?.title ?? "Help" };
}

export default async function InfoPage(props: PageProps<"/help/[slug]">) {
  const { slug } = await props.params;
  const page = infoPages.find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <div className="container-page py-8">
      <nav className="mb-6 text-sm text-ink-500"><Link href="/" className="hover:text-ink-900">Home</Link> / <span className="text-ink-900">{page.title}</span></nav>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside>
          <nav className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
            {infoPages.map((p) => (
              <Link key={p.slug} href={`/help/${p.slug}`}
                className={cn("block border-b border-ink-100 px-4 py-3 text-sm last:border-0 hover:bg-ink-50", p.slug === slug ? "border-l-2 border-l-accent-600 bg-ink-50 font-semibold text-ink-900" : "text-ink-600")}>
                {p.title}
              </Link>
            ))}
          </nav>
        </aside>
        <article className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200 md:p-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{page.title}</h1>
          <p className="mt-3 text-lg text-ink-600">{page.intro}</p>
          {page.sections.map((s) => (
            <section key={s.heading} className="mt-8">
              <h2 className="text-lg font-bold text-ink-900">{s.heading}</h2>
              {s.body.length > 1 ? (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-700">{s.body.map((b) => <li key={b}>{b}</li>)}</ul>
              ) : (
                <p className="mt-3 leading-relaxed text-ink-700">{s.body[0]}</p>
              )}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
