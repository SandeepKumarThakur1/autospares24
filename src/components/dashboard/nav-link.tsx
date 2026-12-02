"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLink({ href, label, icon, soon, allHrefs = [] }: { href: string; label: string; icon: React.ReactNode; soon?: boolean; allHrefs?: string[] }) {
  const path = usePathname();
  // Active = the most specific menu link that matches the current page
  const matches = (h: string) => path === h || (h.split("/").length > 2 && path.startsWith(`${h}/`));
  const best = allHrefs.filter(matches).sort((a, b) => b.length - a.length)[0];
  const active = best ? best === href : matches(href);
  if (soon)
    return (
      <span className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-500" title="Planned for a later stage">
        <span className="[&>svg]:size-4">{icon}</span>
        {label}
        <span className="ml-auto rounded bg-white/10 px-1.5 text-[10px] text-ink-400">soon</span>
      </span>
    );
  return (
    <Link href={href} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition", active ? "bg-white/10 font-semibold text-white" : "hover:bg-white/5 hover:text-white")}>
      <span className="[&>svg]:size-4">{icon}</span>
      {label}
    </Link>
  );
}
