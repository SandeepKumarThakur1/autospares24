"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "@/components/icons";
import { Field, Input, Checkbox, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { login, signup, type AuthState } from "@/server/actions/auth";
import { countryNames } from "@/data/sellers";
import { cn } from "@/lib/utils";

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input type={show ? "text" : "password"} className="pr-11" {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-400 hover:text-ink-700" aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function Tabs({ active }: { active: "login" | "register" }) {
  const params = useSearchParams();
  const q = params.get("next") ? `?next=${encodeURIComponent(params.get("next")!)}` : "";
  return (
    <div className="mb-8 grid grid-cols-2 border-b border-ink-200 text-center text-sm font-semibold">
      <Link href={`/login${q}`} className={cn("pb-3", active === "login" ? "border-b-2 border-ink-900 text-ink-900" : "text-ink-400 hover:text-ink-700")}>Sign in</Link>
      <Link href={`/register${q}`} className={cn("pb-3", active === "register" ? "border-b-2 border-ink-900 text-ink-900" : "text-ink-400 hover:text-ink-700")}>Create account</Link>
    </div>
  );
}

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<AuthState | undefined, FormData>(login, undefined);
  return (
    <div>
      <Tabs active="login" />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Welcome back</h1>
      <p className="mt-1 text-ink-500">Sign in to track orders, save vehicles and manage your store.</p>
      {state?.error && <Alert tone="danger" className="mt-6">{state.error}</Alert>}
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="next" value={params.get("next") ?? ""} />
        <Field label="Email" error={state?.fields?.email}>
          <Input name="email" type="email" required autoComplete="email" defaultValue={state?.values?.email} aria-invalid={!!state?.fields?.email} />
        </Field>
        <Field label="Password" error={state?.fields?.password}>
          <PasswordInput name="password" required autoComplete="current-password" aria-invalid={!!state?.fields?.password} />
        </Field>
        <div className="flex justify-end"><span className="text-sm text-ink-400" title="Password reset needs the email service (later stage)">Forgot password? (coming soon)</span></div>
        <Button className="w-full" size="lg" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />} Sign in</Button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-500">New to Auto Spares 24? <Link href="/register" className="font-semibold text-ink-900 hover:text-accent-700">Create an account</Link></p>
    </div>
  );
}

export function RegisterForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<AuthState | undefined, FormData>(signup, undefined);
  const [type, setType] = useState<"person" | "business">((state?.values?.type as "business") ?? (params.get("type") === "business" ? "business" : "person"));
  const f = state?.fields ?? {};
  const v = state?.values ?? {};

  return (
    <div>
      <Tabs active="register" />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">Create your account</h1>
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-ink-100 p-1 text-sm font-semibold">
        {(["person", "business"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={cn("rounded-md py-2", type === t ? "bg-white text-ink-900 shadow-sm" : "text-ink-500")}>
            {t === "person" ? "Private buyer" : "Business / seller"}
          </button>
        ))}
      </div>
      {state?.error && <Alert tone="danger" className="mt-6">{state.error}</Alert>}
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="next" value={params.get("next") ?? ""} />
        {type === "business" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name" error={f.company} className="sm:col-span-2"><Input name="company" defaultValue={v.company} aria-invalid={!!f.company} /></Field>
            <Field label="Registration no." error={f.regNo}><Input name="regNo" defaultValue={v.regNo} aria-invalid={!!f.regNo} /></Field>
            <Field label="VAT no. (optional)"><Input name="vat" defaultValue={v.vat} /></Field>
            <Field label="City" error={f.city}><Input name="city" defaultValue={v.city} aria-invalid={!!f.city} /></Field>
            <Field label="Country" error={f.country}>
              <Select name="country" defaultValue={v.country ?? "LT"}>
                {Object.entries(countryNames).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </Select>
            </Field>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" error={f.firstName}><Input name="firstName" autoComplete="given-name" defaultValue={v.firstName} aria-invalid={!!f.firstName} /></Field>
          <Field label="Last name" error={f.lastName}><Input name="lastName" autoComplete="family-name" defaultValue={v.lastName} aria-invalid={!!f.lastName} /></Field>
        </div>
        <Field label="Email" error={f.email}><Input name="email" type="email" autoComplete="email" defaultValue={v.email} aria-invalid={!!f.email} /></Field>
        <Field label="Password" error={f.password} hint="At least 8 characters, with a letter and a number"><PasswordInput name="password" autoComplete="new-password" aria-invalid={!!f.password} /></Field>
        <Field label="Repeat password" error={f.password2}><PasswordInput name="password2" autoComplete="new-password" aria-invalid={!!f.password2} /></Field>
        <div>
          <Checkbox name="terms" defaultChecked={v.terms === "on"} label={<>I agree to the <Link href="/help/terms" className="font-semibold text-ink-900 underline">terms</Link> and <Link href="/help/privacy" className="font-semibold text-ink-900 underline">privacy policy</Link>.</>} />
          {f.terms && <p className="mt-1 text-xs text-danger-600">{f.terms}</p>}
        </div>
        <Button className="w-full" size="lg" disabled={pending}>{pending && <Loader2 className="size-4 animate-spin" />} {type === "business" ? "Apply as a seller" : "Create account"}</Button>
      </form>
      {type === "business" && <p className="mt-4 text-xs text-ink-500">Seller accounts are reviewed by our team. You can set up your store straight away; your parts become visible after approval.</p>}
    </div>
  );
}
