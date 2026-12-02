import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySessionToken, type Role } from "@/lib/session-token";

export async function createSession(userId: string, role: Role) {
  const token = await signSession({ userId, role });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function deleteSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  seller: { id: string; storeName: string; status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" } | null;
}

/**
 * The signed-in user, re-read from the database on every request (so role
 * changes and deleted accounts take effect immediately). Cached per request.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true, email: true, firstName: true, lastName: true, role: true,
      seller: { select: { id: true, storeName: true, status: true } },
    },
  });
  return user;
});

/** For pages: redirect to /login when signed out. */
export async function requireUser(next = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** For pages: only the given roles may continue; others are sent to their home. */
export async function requireRole(roles: Role[], next: string) {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect(homeFor(user.role));
  return user;
}

export function homeFor(role: Role) {
  return role === "ADMIN" ? "/admin" : role === "SELLER" ? "/seller" : "/account";
}

/** For server actions and route handlers: throws instead of redirecting. */
export class AuthError extends Error {
  constructor(public status: 401 | 403, message: string) {
    super(message);
  }
}
export async function assertRole(roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) throw new AuthError(401, "Please sign in");
  if (!roles.includes(user.role)) throw new AuthError(403, "You are not allowed to do this");
  return user;
}

/** For seller pages: the signed-in seller and their store. */
export async function requireSeller(next = "/seller") {
  const user = await requireRole(["SELLER"], next);
  if (!user.seller) redirect("/account");
  return { user, seller: user.seller };
}
