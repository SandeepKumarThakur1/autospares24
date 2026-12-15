import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { ReturnTabs, parseReturnStatus } from "@/components/orders/status-tabs";
import { ReturnsTable } from "@/components/orders/returns-table";
import { ordersWithReturns } from "@/server/orders";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Returns" };

export default async function SellerReturns({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { seller } = await requireSeller("/seller/returns");
  const status = parseReturnStatus((await searchParams).status);
  const orders = await ordersWithReturns({ sellerId: seller.id, status });
  return (
    <>
      <PageTitle title="Returns" sub="Approve or reject return requests, then confirm when the part is back with you." />
      <ReturnTabs base="/seller/returns" current={status} />
      <ReturnsTable orders={orders} href={(o) => `/seller/orders/${o.id}`} empty={status ? "No returns with this status" : "No return requests"} />
    </>
  );
}
