import type { Metadata } from "next";
import ParticleCanvas from "@/components/ParticleCanvas";
import CustomPaintingForm from "@/components/CustomPaintingForm";

export const metadata: Metadata = {
  title: "Custom Painting — Artz",
  description:
    "Commission a bespoke original handmade painting tailored to your space, palette, and dimensions.",
};

export default function CustomPaintingPage() {
  return (
    <main className="page-contact">
      <section className="page-hero page-hero--contact">
        <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
        <div className="container page-hero__inner">
          <span className="eyebrow hero__eyebrow">
            <i></i> Bespoke Atelier Commission
          </span>
          <h1 className="display page-hero__title">
            Imagine an<br />
            <em>original work.</em>
          </h1>
          <p className="page-hero__lede">
            Commission an entirely new painting crafted slowly to your concept,
            dimensions, and palette.
          </p>
        </div>
      </section>

      <CustomPaintingForm />
    </main>
  );
}
