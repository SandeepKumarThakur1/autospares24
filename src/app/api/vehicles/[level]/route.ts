import { NextResponse } from "next/server";
import { getGenerations, getModels, getSelectableMakes, getVariants } from "@/server/catalog";

// GET /api/vehicles/makes
// GET /api/vehicles/models?makeId=
// GET /api/vehicles/generations?modelId=
// GET /api/vehicles/variants?generationId=
export async function GET(req: Request, ctx: RouteContext<"/api/vehicles/[level]">) {
  const { level } = await ctx.params;
  const sp = new URL(req.url).searchParams;
  const id = (k: string) => {
    const v = sp.get(k);
    return v && /^[a-z0-9_-]{1,80}$/.test(v) ? v : null;
  };

  switch (level) {
    case "makes":
      return NextResponse.json((await getSelectableMakes()).map(({ id, name }) => ({ id, label: name })));
    case "models": {
      const makeId = id("makeId");
      if (!makeId) return NextResponse.json({ error: { code: "BAD_REQUEST", message: "makeId is required" } }, { status: 400 });
      return NextResponse.json((await getModels(makeId)).map(({ id, name }) => ({ id, label: name })));
    }
    case "generations": {
      const modelId = id("modelId");
      if (!modelId) return NextResponse.json({ error: { code: "BAD_REQUEST", message: "modelId is required" } }, { status: 400 });
      return NextResponse.json((await getGenerations(modelId)).map((g) => ({ id: g.id, label: `${g.code} (${g.yearFrom}–${g.yearTo ?? "now"})` })));
    }
    case "variants": {
      const generationId = id("generationId");
      if (!generationId) return NextResponse.json({ error: { code: "BAD_REQUEST", message: "generationId is required" } }, { status: 400 });
      return NextResponse.json((await getVariants(generationId)).map((v) => ({ id: v.id, label: `${v.name} · ${v.powerKw} kW ${v.fuelType.toLowerCase()}` })));
    }
    default:
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Unknown level" } }, { status: 404 });
  }
}
