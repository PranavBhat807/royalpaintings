import type { Metadata } from "next";
import ParticleCanvas from "@/components/ParticleCanvas";
import ShopGallery from "@/components/ShopGallery";
import { listProducts } from "@/lib/productsRepo";
import type { Product } from "@/types/product";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop — Artz",
  description:
    "Explore original handmade paintings from Artz. Abstract, nature, landscape, floral, and modern works signed and ready to hang.",
};

export default async function ShopPage() {
  let products: Product[] = [];
  let loadError: string | null = null;

  try {
    products = await listProducts();
  } catch (err) {
    console.error("Failed to load shop products:", err);
    loadError = "Unable to load paintings right now. Please try again shortly.";
  }

  return (
    <main className="page-shop">
      {/* ==================== SHOP GALLERY ==================== */}
      <ShopGallery initialProducts={products} loadError={loadError} />
    </main>
  );
}
