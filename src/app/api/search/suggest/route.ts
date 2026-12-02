import { NextResponse } from "next/server";
import { suggest } from "@/server/catalog";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 80);
  return NextResponse.json(await suggest(q));
}
