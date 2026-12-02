import Link from "next/link";
import { LogoMark, Wordmark } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";
import { logout } from "@/server/actions/auth";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  soon?: boolean;
}

export function DashboardShell({ area, nav, user, email, children }: { area: string; nav: NavItem[]; user: string; email?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink-950 text-ink-300 lg:flex">
        <Link href="/" className="flex h-16 items-center gap-2.5 px-5">
          <LogoMark onDark className="size-9" />
          <Wordmark onDark className="text-lg" />
          <span className="ml-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-ink-300 uppercase">{area}</span>
        </Link>
        <nav className="flex-1 space-y-0.5 px-3 py-4">
          {nav.map((n) => <NavLink key={n.href} {...n} allHrefs={nav.filter((x) => !x.soon).map((x) => x.href)} />)}
        </nav>
        <div className="border-t border-ink-800 p-4 text-sm">
          <p className="truncate font-semibold text-white">{user}</p>
          {email && <p className="truncate text-xs text-ink-400">{email}</p>}
          <div className="mt-3 flex items-center justify-between">
            <Link href="/" className="text-ink-400 hover:text-white">← Marketplace</Link>
            <form action={logout}><button className="text-ink-400 hover:text-white">Sign out</button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex h-14 items-center gap-3 border-b border-ink-200 bg-white px-4 lg:hidden">
          <Link href="/" aria-label="Marketplace"><LogoMark className="size-8" /></Link><span className="font-extrabold">{area}</span>
          <nav className="scrollbar-none ml-2 flex gap-1 overflow-x-auto text-sm">
            {nav.filter((n) => !n.soon).map((n) => <Link key={n.href} href={n.href} className="rounded px-2 py-1 whitespace-nowrap text-ink-600">{n.label}</Link>)}
          </nav>
          <form action={logout} className="ml-auto shrink-0"><button className="text-sm font-semibold text-ink-600">Sign out</button></form>
        </div>
        <div className="mx-auto max-w-[1200px] p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">{title}</h1>
        {sub && <p className="mt-1 text-ink-500">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, tone = "neutral" }: { label: string; value: string; hint?: string; tone?: "neutral" | "accent" | "warn" }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
      <p className="text-sm text-ink-500">{label}</p>
      <p className={cn("mt-2 text-3xl font-extrabold", tone === "accent" ? "text-accent-600" : tone === "warn" ? "text-warn-600" : "text-ink-900")}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

export function DataTable({ head, rows, empty = "Nothing here yet" }: { head: string[]; rows: React.ReactNode[][]; empty?: string }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink-200 bg-ink-50 text-xs font-semibold tracking-wide text-ink-500 uppercase">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {rows.length === 0 ? (
            <tr><td colSpan={head.length} className="px-4 py-10 text-center text-ink-500">{empty}</td></tr>
          ) : rows.map((r, i) => <tr key={i} className="hover:bg-ink-50/60">{r.map((c, j) => <td key={j} className="px-4 py-3 align-middle">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
