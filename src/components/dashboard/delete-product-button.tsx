"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "@/components/icons";
import { deleteProduct } from "@/server/actions/products";

/** Two-step delete (no browser confirm dialog): first click asks, second click deletes. */
export function DeleteProductButton({ id, title }: { id: string; title: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (asking)
    return (
      <span className="flex items-center gap-1">
        <button
          disabled={pending}
          onClick={() => start(async () => { const fd = new FormData(); fd.set("id", id); await deleteProduct(fd); })}
          className="rounded-md bg-danger-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Deleting…" : "Delete"}
        </button>
        <button onClick={() => setAsking(false)} className="rounded-md px-2 py-1 text-xs text-ink-500 hover:bg-ink-100">Cancel</button>
      </span>
    );
  return (
    <button onClick={() => setAsking(true)} className="grid size-8 place-items-center rounded-md text-ink-600 hover:bg-danger-50 hover:text-danger-600" aria-label={`Delete ${title}`} title="Delete">
      <Trash2 className="size-4" />
    </button>
  );
}
