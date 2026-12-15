import { Boxes, Car, ClipboardList, FileText, LayoutDashboard, Settings, Star, Store, Tags, Undo2, Users } from "@/components/icons";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireRole } from "@/server/auth/session";

// Admin only — checked here on the server, and early in src/proxy.ts.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["ADMIN"], "/admin");
  return (
    <DashboardShell
      area="Admin"
      user={`${user.firstName} ${user.lastName}`}
      email={user.email}
      nav={[
        { href: "/admin", label: "Dashboard", icon: <LayoutDashboard /> },
        { href: "/admin/sellers", label: "Sellers", icon: <Store /> },
        { href: "/admin/orders", label: "Orders", icon: <ClipboardList /> },
        { href: "/admin/vehicles", label: "Vehicles", icon: <Car /> },
        { href: "/admin/audit-logs", label: "Audit log", icon: <FileText /> },
        { href: "/admin/customers", label: "Customers", icon: <Users />, soon: true },
        { href: "/admin/products", label: "Products", icon: <Boxes />, soon: true },
        { href: "/admin/categories", label: "Categories", icon: <Tags />, soon: true },
        { href: "/admin/returns", label: "Returns", icon: <Undo2 />, soon: true },
        { href: "/admin/reviews", label: "Reviews", icon: <Star />, soon: true },
        { href: "/admin/settings", label: "Settings", icon: <Settings />, soon: true },
      ]}
    >
      {children}
    </DashboardShell>
  );
}
