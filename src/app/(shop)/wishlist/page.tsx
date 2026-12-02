import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = { title: "Saved parts" };

export default function WishlistPage() {
  return (
    <div className="container-page py-8">
      <h1 className="text-2xl font-extrabold text-ink-900">Saved parts</h1>
      <WishlistView />
    </div>
  );
}
