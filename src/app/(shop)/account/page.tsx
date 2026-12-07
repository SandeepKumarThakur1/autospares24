import Link from "next/link";
import type { Metadata } from "next";
import { Car, Heart, LogOut, Package, ShieldCheck, Store, User } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { getCurrentVehicle } from "@/server/current-vehicle";
import { logout } from "@/server/actions/auth";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { customerOrders } from "@/server/orders";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "My account" };

const roleLabel = { CUSTOMER: "Customer", SELLER: "Seller", ADMIN: "Administrator" } as const;

export default async function AccountPage() {
  const user = await requireUser("/account");
  const [vehicle, orders] = await Promise.all([getCurrentVehicle(), customerOrders(user.id)]);
  const recent = orders.slice(0, 3);

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-500">My account</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">Hello, {user.firstName}</h1>
        </div>
        <form action={logout}>
          <button className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-ink-700 ring-1 ring-ink-200 hover:ring-ink-400">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </div>

      {user.role !== "CUSTOMER" && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] bg-ink-900 p-5 text-white">
          <p className="flex items-center gap-2 font-semibold">
            {user.role === "ADMIN" ? <ShieldCheck className="size-5 text-accent-500" /> : <Store className="size-5 text-accent-500" />}
            {user.role === "ADMIN" ? "You have administrator access." : `Seller account: ${user.seller?.storeName ?? ""}`}
          </p>
          <ButtonLink href={user.role === "ADMIN" ? "/admin" : "/seller"}>{user.role === "ADMIN" ? "Open admin dashboard" : "Open seller portal"}</ButtonLink>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
          <h2 className="flex items-center gap-2 font-bold text-ink-900"><User className="size-4 text-accent-600" /> Profile</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Name</dt><dd className="font-medium text-ink-900">{user.firstName} {user.lastName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Email</dt><dd className="truncate font-medium text-ink-900">{user.email}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink-500">Account type</dt><dd><Badge tone="dark">{roleLabel[user.role]}</Badge></dd></div>
            {user.seller && (
              <div className="flex justify-between gap-3"><dt className="text-ink-500">Seller status</dt><dd><Badge tone={user.seller.status === "APPROVED" ? "ok" : "warn"}>{user.seller.status === "APPROVED" ? "Approved" : user.seller.status === "PENDING" ? "Waiting for approval" : user.seller.status.toLowerCase()}</Badge></dd></div>
            )}
          </dl>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
          <h2 className="flex items-center gap-2 font-bold text-ink-900"><Car className="size-4 text-accent-600" /> My vehicle</h2>
          {vehicle ? (
            <>
              <p className="mt-3 font-semibold text-ink-900">{vehicle.label}</p>
              <p className="text-sm text-ink-500">{vehicle.variant.powerKw} kW · {vehicle.variant.engineCode ?? ""}</p>
              <Link href="/parts" className="mt-3 inline-block text-sm font-semibold text-info-600 hover:underline">Show compatible parts →</Link>
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-500">No vehicle selected. Use “Select vehicle” at the top of the page.</p>
          )}
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
          <h2 className="flex items-center gap-2 font-bold text-ink-900"><Heart className="size-4 text-accent-600" /> Saved parts</h2>
          <p className="mt-3 text-sm text-ink-500">Parts you saved with the heart button.</p>
          <Link href="/wishlist" className="mt-3 inline-block text-sm font-semibold text-info-600 hover:underline">Open saved parts →</Link>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200 md:col-span-2 lg:col-span-3">
          <h2 className="flex items-center gap-2 font-bold text-ink-900"><Package className="size-4 text-accent-600" /> My orders</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-ink-500">You haven&apos;t ordered anything yet. <Link href="/parts" className="font-semibold text-info-600 hover:underline">Browse parts →</Link></p>
          ) : (
            <>
              <ul className="mt-3 divide-y divide-ink-100 text-sm">
                {recent.map((o) => (
                  <li key={o.id}>
                    <Link href={`/account/orders/${o.number}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-ink-50/60">
                      <span className="font-mono font-semibold text-ink-900">{o.number}</span>
                      <OrderStatusBadge status={o.status} />
                      <span className="line-clamp-1 min-w-0 flex-1 text-ink-600">{o.items.map((i) => i.title).join(", ")}</span>
                      <span className="font-semibold text-ink-900">{formatPrice(o.totalCents)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/account/orders" className="mt-3 inline-block text-sm font-semibold text-info-600 hover:underline">All orders ({orders.length}) →</Link>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
