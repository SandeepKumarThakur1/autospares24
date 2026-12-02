"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/server/db";
import { assertRole, AuthError } from "@/server/auth/session";

const decisionSchema = z.object({
  sellerId: z.string().min(1).max(40),
  decision: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
});

export interface DecisionState {
  ok?: boolean;
  error?: string;
}

/** Approve / reject / suspend a seller. Admin only. Every change is written to the audit log. */
export async function decideSeller(_prev: DecisionState | undefined, formData: FormData): Promise<DecisionState> {
  let admin;
  try {
    admin = await assertRole(["ADMIN"]);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Not allowed" };
  }
  const parsed = decisionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Invalid request" };
  const { sellerId, decision } = parsed.data;

  const before = await prisma.seller.findUnique({ where: { id: sellerId }, select: { status: true } });
  if (!before) return { error: "Seller not found" };

  await prisma.$transaction([
    prisma.seller.update({
      where: { id: sellerId },
      data: { status: decision, approvedAt: decision === "APPROVED" ? new Date() : null },
    }),
    prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: `seller.${decision.toLowerCase()}`,
        entityType: "Seller",
        entityId: sellerId,
        before: { status: before.status },
        after: { status: decision },
      },
    }),
  ]);

  revalidatePath("/admin/sellers");
  revalidatePath("/admin/audit-logs");
  return { ok: true };
}
