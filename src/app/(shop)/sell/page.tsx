import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Car, ChartColumn, Globe, Layers, Wallet } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Sell your parts" };

const benefits = [
  [Globe, "Reach buyers across Europe", "Your stock is visible to drivers and workshops in every market we serve."],
  [Car, "Structured compatibility", "Pick vehicles from our database — buyers see a clear “fits your vehicle” label."],
  [Layers, "Simple listing tools", "Photos, condition, part numbers and stock in one form."],
  [Wallet, "Secure payouts", "Buyers pay the platform; you are paid after delivery."],
  [ChartColumn, "Sales overview", "Orders, revenue and inventory in your seller dashboard."],
  [BadgeCheck, "Verified badge", "Approved sellers get a verified badge that builds trust."],
] as const;

export default function SellPage() {
  return (
    <>
      <section className="grid-lines bg-ink-900 text-white">
        <div className="container-page py-16 md:py-24">
          <p className="text-sm font-semibold tracking-wide text-accent-500 uppercase">For dismantlers & parts sellers</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight md:text-5xl">Sell your parts to buyers who know exactly what fits.</h1>
          <p className="mt-5 max-w-2xl text-lg text-ink-300">Register your store, get approved, and list parts linked to exact vehicle variants.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/register?type=business" size="lg">Register as a seller <ArrowRight className="size-4" /></ButtonLink>
            <Link href="/seller" className="inline-flex h-13 items-center rounded-lg px-6 font-semibold text-white ring-1 ring-white/25 hover:ring-white">Preview seller dashboard</Link>
          </div>
        </div>
      </section>
      <section className="container-page grid gap-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map(([Icon, t, d]) => (
          <div key={t} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
            <Icon className="size-7 text-accent-600" />
            <p className="mt-4 text-lg font-bold text-ink-900">{t}</p>
            <p className="mt-1 text-ink-500">{d}</p>
          </div>
        ))}
      </section>
      <section className="container-page pb-16">
        <div className="rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-ink-200">
          <h2 className="text-2xl font-extrabold text-ink-900">How to start</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-4">
            {["Create a business account", "Submit company documents", "Get approved by our team", "List your first parts"].map((s, i) => (
              <li key={s}>
                <span className="grid size-9 place-items-center rounded-full bg-accent-600 font-bold text-white">{i + 1}</span>
                <p className="mt-3 font-semibold text-ink-900">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
