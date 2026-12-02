"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { createSession, deleteSession, homeFor } from "@/server/auth/session";
import { clearRateLimit, rateLimit } from "@/server/auth/rate-limit";
import { loginSchema, signupSchema } from "@/lib/validation";
import { slugify } from "@/data/vehicles";

export interface AuthState {
  error?: string;
  fields?: Record<string, string | undefined>;
  values?: Record<string, string>;
}

const BCRYPT_ROUNDS = 12;
// Compared against when the email doesn't exist, so response time doesn't reveal which emails are registered.
const DUMMY_HASH = "$2b$12$HVy5IBn6Kz5SGncDzAwL.ujMR6o8x3bu6n3QKnWiK9v6QHyc3NYkO";

/** Only allow redirects to paths on this site. */
function safeNext(next: FormDataEntryValue | null) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

function firstErrors(fieldErrors: Record<string, string[] | undefined>) {
  return Object.fromEntries(Object.entries(fieldErrors).map(([k, v]) => [k, v?.[0]]));
}

export async function login(_prev: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fields: firstErrors(parsed.error.flatten().fieldErrors), values: { email: raw.email ?? "" } };

  const { email, password } = parsed.data;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = rateLimit(`login:${email}:${ip}`);
  if (!limit.ok) return { error: `Too many attempts. Try again in ${limit.retryInMin} minutes.`, values: { email } };

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true, passwordHash: true } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok) return { error: "Email or password is incorrect.", values: { email } };

  clearRateLimit(`login:${email}:${ip}`);
  await createSession(user.id, user.role);
  redirect(safeNext(formData.get("next")) ?? homeFor(user.role));
}

export async function signup(_prev: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const { password: _p, password2: _p2, ...keep } = raw;
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { fields: firstErrors(parsed.error.flatten().fieldErrors), values: keep };
  const d = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email: d.email }, select: { id: true } });
  if (exists) return { fields: { email: "An account with this email already exists. Sign in instead." }, values: keep };

  const passwordHash = await bcrypt.hash(d.password, BCRYPT_ROUNDS);
  const isBusiness = d.type === "business";

  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: { email: d.email, passwordHash, firstName: d.firstName, lastName: d.lastName, role: isBusiness ? "SELLER" : "CUSTOMER" },
    });
    if (isBusiness) {
      const base = slugify(d.company!) || "store";
      const slug = `${base}-${u.id.slice(-6)}`;
      await tx.seller.create({
        data: {
          userId: u.id,
          storeName: d.company!,
          slug,
          status: "PENDING", // an admin must approve the seller before products are visible
          profile: { create: { companyName: d.company!, registrationNo: d.regNo!, vatNo: d.vat || null, city: d.city!, country: d.country!.toUpperCase() } },
        },
      });
    }
    await tx.auditLog.create({ data: { actorId: u.id, action: isBusiness ? "seller.register" : "user.register", entityType: "User", entityId: u.id } });
    return u;
  });

  await createSession(user.id, user.role);
  redirect(safeNext(formData.get("next")) ?? homeFor(user.role));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
