import type { Metadata } from "next";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { auditLogs } from "@/server/dashboard";

export const metadata: Metadata = { title: "Audit log" };

export default async function AuditLogPage() {
  const logs = await auditLogs(200);
  return (
    <>
      <PageTitle title="Audit log" sub="Important actions: registrations, seller decisions and (later) edits, refunds and role changes." />
      <DataTable
        empty="No actions recorded yet"
        head={["Time", "Who", "Action", "Entity", "Change"]}
        rows={logs.map((l) => [
          <span key="t" className="whitespace-nowrap text-xs">{l.createdAt.toLocaleString("en-GB")}</span>,
          l.actor?.email ?? "system",
          <span key="a" className="font-mono text-xs">{l.action}</span>,
          <span key="e" className="font-mono text-xs">{l.entityType} {l.entityId.slice(-8)}</span>,
          <span key="c" className="font-mono text-xs text-ink-500">
            {l.before ? JSON.stringify(l.before) : ""}{l.before && l.after ? " → " : ""}{l.after ? JSON.stringify(l.after) : ""}
          </span>,
        ])}
      />
    </>
  );
}
