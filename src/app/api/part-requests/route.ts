import { NextResponse } from "next/server";
import { partRequestSchema } from "@/lib/validation";

// Demo: validates the "can't find your part" request.
// TODO: store as PartRequest and notify matching sellers.
export async function POST(req: Request) {
  const parsed = partRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: { code: "VALIDATION", fields: parsed.error.flatten().fieldErrors } }, { status: 400 });
  return NextResponse.json({ ok: true, demo: true }, { status: 201 });
}
