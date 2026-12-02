import { SignJWT, jwtVerify } from "jose";

// Signed session token (JWT, HS256). Used by the server and by proxy.ts.
// Holds only the minimum: user id and role — no personal data.

export const SESSION_COOKIE = "as24_session";
export const SESSION_DAYS = 7;

export type Role = "CUSTOMER" | "SELLER" | "ADMIN";
export interface SessionPayload {
  userId: string;
  role: Role;
}

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be set (at least 32 characters).");
    // Development fallback so the project runs out of the box. Never used in production.
    return new TextEncoder().encode("dev-only-insecure-secret-change-me-0123456789");
  }
  if (process.env.NODE_ENV === "production" && secret.startsWith("change-me")) {
    throw new Error("SESSION_SECRET still has the example value. Set a long random secret for production.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(key());
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || !["CUSTOMER", "SELLER", "ADMIN"].includes(payload.role as string)) return null;
    return { userId: payload.userId, role: payload.role as Role };
  } catch {
    return null;
  }
}
