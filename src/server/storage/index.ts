import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * File storage for product photos.
 *
 * Development: files are written to ./storage/uploads and served by
 * src/app/uploads/[...path]/route.ts at /uploads/<key>.
 *
 * Production: implement the same interface for Cloudflare R2 / AWS S3
 * (S3 PutObject / DeleteObject) and return the public CDN URL. Only the URL
 * and key are stored in PostgreSQL (ProductImage) — never the file itself.
 */
export interface StoredFile {
  key: string; // e.g. "products/sl_123/9f1c….webp"
  url: string; // public URL shown in <img>
  width?: number;
  height?: number;
}

export interface Storage {
  put(key: string, data: Buffer, contentType: string): Promise<StoredFile>;
  remove(key: string): Promise<void>;
}

const ROOT = path.join(process.cwd(), "storage", "uploads");

/** Resolves a key inside the uploads folder and refuses anything that escapes it. */
export function resolveKey(key: string) {
  const full = path.resolve(ROOT, key);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Invalid file key");
  return full;
}

const localStorage: Storage = {
  async put(key, data) {
    const full = resolveKey(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data);
    return { key, url: `/uploads/${key}` };
  },
  async remove(key) {
    try {
      await unlink(resolveKey(key));
    } catch {
      /* already gone */
    }
  },
};

export const storage: Storage = localStorage;

export async function readLocal(key: string) {
  return readFile(resolveKey(key));
}

// ── Image validation ───────────────────────────────

export const MAX_IMAGES = 12;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const signatures: { type: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { type: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { type: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
];

/** Checks the real file content (not just the name or browser-reported type). */
export function detectImage(buf: Buffer) {
  return signatures.find((s) => s.test(buf)) ?? null;
}

export function newImageKey(sellerId: string, ext: string) {
  return `products/${sellerId}/${randomUUID()}.${ext}`;
}

export const contentTypes: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
