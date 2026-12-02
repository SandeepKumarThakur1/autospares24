import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { getVehicleTree } from "@/server/catalog";

export const metadata: Metadata = { title: "Vehicle database" };

export default async function AdminVehicles() {
  const tree = await getVehicleTree();
  const models = tree.reduce((s, m) => s + m.models.length, 0);
  const gens = tree.reduce((s, m) => s + m.models.reduce((a, md) => a + md.generations.length, 0), 0);
  const vars = tree.reduce((s, m) => s + m.models.reduce((a, md) => a + md.generations.reduce((b, g) => b + g.variants.length, 0), 0), 0);

  return (
    <>
      <PageTitle title="Vehicle database" sub={`${tree.length} makes · ${models} models · ${gens} generations · ${vars} variants`} />
      <div className="space-y-2">
        {tree.filter((m) => m.models.length).map((m) => (
          <details key={m.id} className="rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
            <summary className="flex cursor-pointer items-center justify-between px-5 py-3 font-semibold text-ink-900">
              {m.name} <span className="text-sm font-normal text-ink-500">{m.models.length} models</span>
            </summary>
            <div className="border-t border-ink-100 px-5 py-3">
              {m.models.map((md) => (
                <div key={md.id} className="py-2">
                  <p className="font-semibold text-ink-800">{md.name}</p>
                  {md.generations.map((g) => (
                    <p key={g.id} className="mt-1 ml-4 text-sm text-ink-600">
                      <span className="font-mono font-semibold text-ink-900">{g.code}</span> ({g.yearFrom}–{g.yearTo ?? "now"}) — {g.variants.map((v) => v.name).join(", ")}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
      <p className="mt-4 text-sm text-ink-500">Editing and CSV import are connected in the admin stage.</p>
    </>
  );
}
