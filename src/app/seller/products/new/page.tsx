import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { ProductForm } from "@/components/dashboard/product-form";
import { getCategoryTree } from "@/server/catalog";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const { seller } = await requireSeller("/seller/products/new");
  const categories = (await getCategoryTree()).map((c) => ({ id: c.id, name: c.name, children: c.children.map((s) => ({ id: s.id, name: s.name })) }));
  return (
    <>
      <PageTitle title="Add product" sub="Compatibility is chosen from the vehicle database — never typed as free text." />
      <ProductForm categories={categories} storeApproved={seller.status === "APPROVED"} />
    </>
  );
}
