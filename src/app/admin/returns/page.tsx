import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { ReturnTabs, parseReturnStatus } from "@/components/orders/status-tabs";
import { ReturnsTable } from "@/components/orders/returns-table";
import { ordersWithReturns } from "@/server/orders";

export const metadata: Metadata = { title: "Returns" };

export default async function AdminReturns({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = parseReturnStatus((await searchParams).status);
  const orders = await ordersWithReturns({ status });
  return (
    <>
      <PageTitle title="Returns" sub="All return requests. Step in when a seller doesn't respond, and record refunds once the part is received." />
      <ReturnTabs base="/admin/returns" current={status} />
      <ReturnsTable orders={orders} href={(o) => `/admin/orders/${o.id}`} showSeller empty={status ? "No returns with this status" : "No return requests yet"} />
    </>
  );
}
