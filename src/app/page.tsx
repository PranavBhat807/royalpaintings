import Link from "next/link";
import ParticleCanvas from "@/components/ParticleCanvas";
import HeroTilt from "@/components/HeroTilt";
import HeroMetrics from "@/components/HeroMetrics";
import FeaturedRail from "@/components/FeaturedRail";
import { listProducts } from "@/lib/productsRepo";
import type { Product } from "@/types/product";

export const dynamic = "force-dynamic";

export default async function Home() {
  let featuredProducts: Product[] = [];
  try {
    featuredProducts = await listProducts({ limit: 4 });
  } catch (err) {
    console.error("Failed to load featured products:", err);
  }
  return (
    <main className="page-home">
      {/* ==================== HERO ==================== */}
      <section className="hero" id="hero">
        <ParticleCanvas className="hero__canvas" id="particleCanvas" />

        <div className="hero__aurora" aria-hidden="true">
          <span className="aurora aurora--1"></span>
          <span className="aurora aurora--2"></span>
          <span className="aurora aurora--3"></span>
        </div>

        <div className="hero__inner">
          <div className="hero__left">
            <span className="hero__eyebrow">
              <i></i> Handmade in Bengaluru · MMXXVI
            </span>

            <h1 className="hero__title">
              <span className="hero__line">
                <span className="hero__word">Where</span>
              </span>
              <span className="hero__line">
                <span className="hero__word hero__word--italic">colour</span>{" "}
                <span className="hero__word">becomes</span>
              </span>
              <span className="hero__line">
                <span className="hero__word hero__word--gold">memory.</span>
              </span>
            </h1>

            <p className="hero__lede">
              Original paintings, brushed stroke by stroke in our midnight studio.
              Each canvas a small constellation — waiting for a wall to call home.
            </p>

            <div className="hero__actions">
              <Link
                href="/shop"
                className="btn-gold btn-gold--lg"
                data-magnetic
                data-cursor="link"
              >
                <span>Explore the Collection</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/about" className="btn-ghost" data-cursor="link">
                <span>The Atelier Story</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>

            <HeroMetrics />
          </div>

          <HeroTilt />
        </div>

        <div className="hero__scroll" aria-hidden="true">
          <span>Scroll</span>
          <i></i>
        </div>
      </section>

      {/* ==================== MARQUEE ==================== */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <span>Original Works</span><i>✦</i>
          <span>Slow Made</span><i>✦</i>
          <span>Signed &amp; Certified</span><i>✦</i>
          <span>Studio Direct</span><i>✦</i>
          <span>Shipped Worldwide</span><i>✦</i>
          <span>Original Works</span><i>✦</i>
          <span>Slow Made</span><i>✦</i>
          <span>Signed &amp; Certified</span><i>✦</i>
          <span>Studio Direct</span><i>✦</i>
          <span>Shipped Worldwide</span><i>✦</i>
        </div>
      </div>

      {/* ==================== MANIFESTO ==================== */}
      <section className="manifesto">
        <div className="container manifesto__inner">
          <span className="eyebrow">— Our Belief</span>
          <p className="manifesto__text">
            We believe a painting isn&apos;t decor. It&apos;s <em>a pause</em>,{" "}
            <em>a memory</em>, a small universe you get to live inside.
          </p>
        </div>
      </section>

      {/* ==================== FEATURED — HORIZONTAL RAIL ==================== */}
      <section className="featured" id="featured">
        <div className="featured__intro container">
          <span className="eyebrow">— Chapter I · Featured Works</span>
          <h2 className="display">
            Signature canvases,<br />
            <em>freshly varnished.</em>
          </h2>
          <p className="featured__hint">
            Drag to explore <span>→</span>
          </p>
        </div>

        <FeaturedRail products={featuredProducts} />
      </section>

      {/* ==================== PHILOSOPHY — 3 PILLARS ==================== */}
      <section className="pillars">
        <div className="container">
          <header className="section-head">
            <span className="eyebrow">— Chapter II · The Practice</span>
            <h2 className="display">
              More than paintings.<br />
              <em>Quiet acts of devotion.</em>
            </h2>
          </header>

          <div className="pillars__grid">
            <article className="pillar">
              <span className="pillar__num">01</span>
              <div className="pillar__icon">
                <svg
                  viewBox="0 0 60 60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <circle cx="30" cy="30" r="22" />
                  <path d="M18 42c6-10 18-16 24-14" />
                </svg>
              </div>
              <h3>100% Handmade</h3>
              <p>Every stroke laid by hand. No prints, no reproductions, no shortcuts.</p>
            </article>

            <article className="pillar">
              <span className="pillar__num">02</span>
              <div className="pillar__icon">
                <svg
                  viewBox="0 0 60 60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <path d="M30 8 L50 30 L30 52 L10 30 Z" />
                  <circle cx="30" cy="30" r="6" />
                </svg>
              </div>
              <h3>One of One</h3>
              <p>Signed, dated, and forever singular. No two canvases will ever match.</p>
            </article>

            <article className="pillar">
              <span className="pillar__num">03</span>
              <div className="pillar__icon">
                <svg
                  viewBox="0 0 60 60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <rect x="12" y="20" width="36" height="24" rx="3" />
                  <path d="M22 20v-4a8 8 0 0 1 16 0v4" />
                </svg>
              </div>
              <h3>Arrives Ready</h3>
              <p>Stretched, varnished, and wrapped in museum-grade care. Unbox and hang.</p>
            </article>
          </div>
        </div>
      </section>

      {/* ==================== CTA CLOSER ==================== */}
      <section className="closer">
        <div className="container closer__inner">
          <span className="closer__star" aria-hidden="true">✦</span>
          <h2 className="display closer__title">
            Let&apos;s find the one<br />
            <em>that belongs to you.</em>
          </h2>
          <div className="closer__actions">
            <Link
              href="/shop"
              className="btn-gold btn-gold--lg"
              data-magnetic
              data-cursor="link"
            >
              <span>Browse the Gallery</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link href="/contact" className="btn-ghost" data-cursor="link">
              <span>Commission a Work</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
