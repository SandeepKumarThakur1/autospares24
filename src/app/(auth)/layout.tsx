import Link from "next/link";
import { ArrowLeft, Bell, Car, MessageSquare, PackageCheck, Zap } from "@/components/icons";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 md:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"><ArrowLeft className="size-4" /> Back to shop</Link>
          <Logo onDark={false} compact />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-ink-400">
          <Link href="/help/terms" className="hover:text-ink-700">Terms</Link> · <Link href="/help/privacy" className="hover:text-ink-700">Privacy</Link> · <Link href="/help/faq" className="hover:text-ink-700">Help</Link>
        </p>
      </div>
      <div className="grid-lines relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="absolute -top-24 -right-24 size-[420px] rounded-full border-[36px] border-white/[0.04]" />
        <h2 className="max-w-md text-4xl leading-tight font-extrabold">Your account, your garage, your orders.</h2>
        <ul className="mt-8 space-y-4 text-ink-300">
          {[[Car, "Save your vehicles for one-click fit checks"], [Zap, "Faster checkout with saved addresses"], [PackageCheck, "Track orders and returns"], [Bell, "Get notified when parts for your car are listed"], [MessageSquare, "Contact sellers directly (coming soon)"]].map(([Icon, t]) => {
            const I = Icon as typeof Car;
            return <li key={t as string} className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10"><I className="size-4 text-accent-500" /></span>{t as string}</li>;
          })}
        </ul>
      </div>
    </div>
  );
}
