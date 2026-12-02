"use client";

import { useActionState } from "react";
import { decideSeller, type DecisionState } from "@/server/actions/admin";

type Status = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export function SellerDecision({ sellerId, name, status }: { sellerId: string; name: string; status: Status }) {
  const [state, action, pending] = useActionState<DecisionState | undefined, FormData>(decideSeller, undefined);
  const btn = "rounded-md px-2.5 py-1 text-xs font-semibold disabled:opacity-50";
  return (
    <form action={action} className="flex flex-wrap items-center gap-1.5">
      <input type="hidden" name="sellerId" value={sellerId} />
      {status !== "APPROVED" && (
        <button name="decision" value="APPROVED" disabled={pending} className={`${btn} bg-ok-600 text-white hover:bg-ok-700`} aria-label={`Approve ${name}`}>Approve</button>
      )}
      {status === "PENDING" && (
        <button name="decision" value="REJECTED" disabled={pending} className={`${btn} text-danger-600 ring-1 ring-danger-600/30 hover:bg-danger-50`} aria-label={`Reject ${name}`}>Reject</button>
      )}
      {status === "APPROVED" && (
        <button name="decision" value="SUSPENDED" disabled={pending} className={`${btn} text-warn-600 ring-1 ring-warn-600/30 hover:bg-warn-50`} aria-label={`Suspend ${name}`}>Suspend</button>
      )}
      {state?.error && <span className="text-xs text-danger-600">{state.error}</span>}
    </form>
  );
}
