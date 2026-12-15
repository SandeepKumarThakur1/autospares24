import type { Metadata } from "next";
import { Star } from "@/components/icons";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { sellersForAdmin } from "@/server/dashboard";
import { countryNames } from "@/data/sellers";
import { SellerDecision } from "./seller-decision";

export const metadata: Metadata = { title: "Sellers" };

const tone = { PENDING: "warn", APPROVED: "ok", REJECTED: "danger", SUSPENDED: "neutral" } as const;
const label = { PENDING: "Pending review", APPROVED: "Approved", REJECTED: "Rejected", SUSPENDED: "Suspended" } as const;

export default async function AdminSellers() {
  const sellers = await sellersForAdmin();
  const pending = sellers.filter((s) => s.status === "PENDING").length;
  return (
    <>
      <PageTitle title="Sellers" sub={`${sellers.length} sellers · ${pending} waiting for approval. Every decision is written to the audit log.`} />
      <DataTable
        head={["Store", "Contact", "Location", "Products", "Rating", "Status", "Action"]}
        rows={sellers.map((s) => [
          <span key="n" className="font-semibold text-ink-900">{s.storeName}</span>,
          <span key="c" className="text-xs"><span className="block text-ink-900">{s.contact}</span>{s.email}</span>,
          `${s.city}${s.country ? `, ${countryNames[s.country] ?? s.country}` : ""}`,
          String(s.products),
          <span key="r" className="inline-flex items-center gap-1"><Star className="size-3.5 fill-accent-500 text-accent-500" />{s.rating.toFixed(1)}</span>,
          <Badge key="st" tone={tone[s.status]}>{label[s.status]}</Badge>,
          <SellerDecision key="a" sellerId={s.id} name={s.storeName} status={s.status} />,
        ])}
      />
    </>
  );
}
