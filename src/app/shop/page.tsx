import type { Metadata } from "next";
import ParticleCanvas from "@/components/ParticleCanvas";
import ShopGallery from "@/components/ShopGallery";

export const metadata: Metadata = {
  title: "Shop — Auraleaf Artistry",
  description:
    "Explore original handmade paintings from Auraleaf Artistry. Abstract, nature, landscape, floral, and modern works signed and ready to hang.",
};

export default function ShopPage() {
  return (
    <main className="page-shop">
      {/* ==================== PAGE HERO ==================== */}
      <section className="page-hero page-hero--shop">
        <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
        <div className="container page-hero__inner">
          <span className="eyebrow hero__eyebrow">
            <i></i> The Collection · 2026
          </span>
          <h1 className="display page-hero__title">
            The full<br />
            <em>constellation.</em>
          </h1>
          <p className="page-hero__lede">
            Every canvas is one of one. Signed, varnished, and shipped ready to hang.
          </p>
        </div>
      </section>

      {/* ==================== SHOP GALLERY ==================== */}
      <ShopGallery />
    </main>
  );
}
