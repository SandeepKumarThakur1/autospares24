import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 px-6 text-center">
      <div>
        <LogoMark className="mx-auto size-16" />
        <h1 className="mt-6 text-3xl font-extrabold text-ink-900">Page not found</h1>
        <p className="mt-2 text-ink-500">The page or part you’re looking for doesn’t exist or was sold.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-lg bg-ink-900 px-5 py-2.5 font-semibold text-white">Home</Link>
          <Link href="/parts" className="rounded-lg px-5 py-2.5 font-semibold ring-1 ring-ink-200">Browse parts</Link>
        </div>
      </div>
    </div>
  );
}
