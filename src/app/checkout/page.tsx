import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import ParticleCanvas from "@/components/ParticleCanvas";
import CheckoutFlow from "@/components/CheckoutFlow";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Checkout — Artz",
  description:
    "Complete your handmade painting order from Artz. Cash on delivery exclusive with insured doorstep delivery.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (!user) {
    const target = params.productId
      ? `/checkout?productId=${encodeURIComponent(params.productId)}`
      : "/checkout";
    redirect(`/signin?redirect=${encodeURIComponent(target)}`);
  }

  return (
    <main className="page-checkout">
      {/* ==================== PAGE HERO ==================== */}
      <section className="page-hero page-hero--shop">
        <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
        <div className="container page-hero__inner">
          <span className="eyebrow hero__eyebrow">
            <i></i> Atelier Checkout · Cash On Delivery
          </span>
          <h1 className="display page-hero__title">
            Reserve your<br />
            <em>original piece.</em>
          </h1>
          <p className="page-hero__lede">
            Zero advance payment required. Cash on Delivery is default and exclusive.
            Inspect your artwork in person upon arrival before paying.
          </p>
        </div>
      </section>

      {/* ==================== CHECKOUT FLOW ==================== */}
      <Suspense
        fallback={
          <div
            style={{
              padding: "4rem 0",
              textAlign: "center",
              fontFamily: "var(--f-display)",
              color: "var(--gold)",
            }}
          >
            Loading atelier checkout...
          </div>
        }
      >
        <CheckoutFlow />
      </Suspense>
    </main>
  );
}
