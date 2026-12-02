import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { ProductForm } from "@/components/dashboard/product-form";
import { getCategoryTree } from "@/server/catalog";
import { requireSeller } from "@/server/auth/session";
import { sellerProductForEdit } from "@/server/dashboard";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage(props: PageProps<"/seller/products/[id]/edit">) {
  const { id } = await props.params;
  const { seller } = await requireSeller(`/seller/products/${id}/edit`);
  // Only the owner can open the edit form
  const [product, tree] = await Promise.all([sellerProductForEdit(seller.id, id), getCategoryTree()]);
  if (!product) notFound();
  const categories = tree.map((c) => ({ id: c.id, name: c.name, children: c.children.map((s) => ({ id: s.id, name: s.name })) }));
  return (
    <>
      <PageTitle title="Edit product" sub={product.title} />
      <ProductForm categories={categories} product={product} storeApproved={seller.status === "APPROVED"} />
    </>
  );
}
