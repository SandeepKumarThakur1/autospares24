import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { VehicleBar } from "@/components/vehicle/vehicle-bar";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <VehicleBar />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
