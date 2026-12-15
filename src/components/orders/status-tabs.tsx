import Link from "next/link";
import { orderStatusLabel, returnStatusLabel, type OrderStatus, type ReturnStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

const tabs: (OrderStatus | "ALL")[] = ["ALL", "PENDING_PAYMENT", "PAYMENT_CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export function parseStatus(v: string | string[] | undefined): OrderStatus | undefined {
  return typeof v === "string" && v in orderStatusLabel ? (v as OrderStatus) : undefined;
}

/** Filter links: All · Pending payment · Paid · … */
export function StatusTabs({ base, current, extra = {} }: { base: string; current?: OrderStatus; extra?: Record<string, string | undefined> }) {
  return (
    <nav className="scrollbar-none mb-4 flex gap-1.5 overflow-x-auto" aria-label="Filter by status">
      {tabs.map((t) => {
        const entries: [string, string | undefined][] = [...Object.entries(extra), ["status", t === "ALL" ? undefined : t]];
        const params = new URLSearchParams(entries.filter((e): e is [string, string] => !!e[1]));
        const active = (t === "ALL" && !current) || t === current;
        return (
          <Link
            key={t}
            href={`${base}${params.size ? `?${params}` : ""}`}
            aria-current={active ? "page" : undefined}
            className={cn("rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap ring-1", active ? "bg-ink-900 text-white ring-ink-900" : "bg-white text-ink-600 ring-ink-200 hover:ring-ink-400")}
          >
            {t === "ALL" ? "All" : orderStatusLabel[t]}
          </Link>
        );
      })}
    </nav>
  );
}

const returnTabs: (ReturnStatus | "ALL")[] = ["ALL", "REQUESTED", "APPROVED", "RECEIVED", "REFUNDED", "REJECTED"];

export function parseReturnStatus(v: string | string[] | undefined): ReturnStatus | undefined {
  return typeof v === "string" && v in returnStatusLabel ? (v as ReturnStatus) : undefined;
}

export function ReturnTabs({ base, current }: { base: string; current?: ReturnStatus }) {
  return (
    <nav className="scrollbar-none mb-4 flex gap-1.5 overflow-x-auto" aria-label="Filter by return status">
      {returnTabs.map((t) => {
        const active = (t === "ALL" && !current) || t === current;
        return (
          <Link
            key={t}
            href={t === "ALL" ? base : `${base}?status=${t}`}
            aria-current={active ? "page" : undefined}
            className={cn("rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap ring-1", active ? "bg-ink-900 text-white ring-ink-900" : "bg-white text-ink-600 ring-ink-200 hover:ring-ink-400")}
          >
            {t === "ALL" ? "All" : returnStatusLabel[t]}
          </Link>
        );
      })}
    </nav>
  );
}
