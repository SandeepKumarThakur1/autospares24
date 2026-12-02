import { NextResponse } from "next/server";
import { getProductsByIds } from "@/server/catalog";

// GET /api/products?ids=pr_0001,pr_0002  (used by the wishlist)
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter((s) => /^[a-z0-9_]{1,40}$/i.test(s)).slice(0, 50);
  return NextResponse.json(await getProductsByIds(ids, { onlyVisible: true }));
}
