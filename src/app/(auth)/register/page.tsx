import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/layout/auth-forms";
import { getCurrentUser, homeFor } from "@/server/auth/session";

export const metadata: Metadata = { title: "Create account" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
