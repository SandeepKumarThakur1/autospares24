import { readLocal, contentTypes } from "@/server/storage";

// Serves locally stored product photos in development / single-server setups.
// With R2 / S3 in production, images are served from the CDN URL instead.
export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path } = await ctx.params;
  const key = path.join("/");
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  const type = contentTypes[ext];
  if (!type || !/^[a-zA-Z0-9_\-./]+$/.test(key) || key.includes("..")) return new Response("Not found", { status: 404 });
  try {
    const data = await readLocal(key);
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
