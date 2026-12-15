import { Boxes, ClipboardList, LayoutDashboard, Plus, Settings, Store, Warehouse } from "@/components/icons";
import { DashboardShell } from "@/components/dashboard/shell";
import { Alert } from "@/components/ui/alert";
import { requireSeller } from "@/server/auth/session";

// Only signed-in sellers reach this area (checked here on the server, and early in src/proxy.ts).
export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const { user, seller } = await requireSeller("/seller");
  return (
    <DashboardShell
      area="Seller"
      user={seller.storeName}
      email={user.email}
      nav={[
        { href: "/seller", label: "Dashboard", icon: <LayoutDashboard /> },
        { href: "/seller/products", label: "Products", icon: <Boxes /> },
        { href: "/seller/products/new", label: "Add product", icon: <Plus /> },
        { href: "/seller/inventory", label: "Inventory", icon: <Warehouse />, soon: true },
        { href: "/seller/orders", label: "Orders", icon: <ClipboardList /> },
        { href: "/seller/store", label: "Store profile", icon: <Store />, soon: true },
        { href: "/seller/settings", label: "Settings", icon: <Settings />, soon: true },
      ]}
    >
      {seller.status !== "APPROVED" && (
        <Alert tone="warn" title={seller.status === "PENDING" ? "Your store is waiting for approval" : `Your store is ${seller.status.toLowerCase()}`} className="mb-6">
          {seller.status === "PENDING"
            ? "Our team reviews new sellers. You can prepare your listings now — they become visible to customers once your store is approved."
            : "Your listings are hidden from customers. Please contact support@autospares24.com."}
        </Alert>
      )}
      {children}
    </DashboardShell>
  );
}
