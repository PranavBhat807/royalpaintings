import type { Metadata } from "next";
import Image from "next/image";
import ParticleCanvas from "@/components/ParticleCanvas";

export const metadata: Metadata = {
  title: "About Us — Auraleaf Artistry",
  description:
    "Learn about Auraleaf Artistry's Bengaluru atelier, our philosophy of slow-made handmade original paintings, and our artists.",
};

export default function AboutPage() {
  return (
    <main className="page-about">
      {/* ==================== PAGE HERO ==================== */}
      <section className="page-hero">
        <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
        <div className="container page-hero__inner">
          <span className="eyebrow hero__eyebrow">
            <i></i> About the Atelier
          </span>
          <h1 className="display page-hero__title">
            Every stroke<br />
            <em>remembers</em> something.
          </h1>
          <p className="page-hero__lede">
            Auraleaf began in a midnight studio with one easel, two tins of pigment,
            and a belief that art should feel like coming home.
          </p>
        </div>
      </section>

      {/* ==================== STORY ==================== */}
      <section className="story">
        <div className="container story__grid">
          <figure className="story__media">
            <div className="story__frame">
              <Image
                src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=85"
                alt="Artist studio with paints, brushes, and canvas"
                width={700}
                height={875}
                style={{ objectFit: "cover" }}
              />
            </div>
            <figcaption className="story__cap">
              <span>N° of a place</span>
              <span>Bengaluru · 2025</span>
            </figcaption>
          </figure>

          <div className="story__body">
            <span className="eyebrow">— Our Philosophy</span>
            <h2 className="display">
              Slowly made.<br />
              <em>Deeply felt.</em>
            </h2>
            <p>
              We paint the way we cook, garden, and walk — slowly, attentively, and with unreasonable care. Every canvas begins as a feeling, becomes a sketch, then a landscape of pigment and patience.
            </p>
            <p>
              No prints. No editions. No AI. Just seven painters, honest materials, and a belief that a room should feel like a page from someone&apos;s journal.
            </p>

            <div className="story__facts">
              <div>
                <span>Founded</span>
                <strong>2019</strong>
              </div>
              <div>
                <span>Artists</span>
                <strong>07</strong>
              </div>
              <div>
                <span>Works placed</span>
                <strong>2,400+</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== MISSION ==================== */}
      <section className="mission">
        <div className="container">
          <header className="section-head">
            <span className="eyebrow">— Chapter I · What We Stand For</span>
            <h2 className="display">
              Mission &amp; <em>vision.</em>
            </h2>
          </header>

          <div className="mission__grid">
            <article className="mission__card">
              <span className="mission__roman">I.</span>
              <h3>Mission</h3>
              <p>
                To create handmade art that connects people to nature, emotion, and authenticity — one brushstroke at a time.
              </p>
            </article>
            <article className="mission__card">
              <span className="mission__roman">II.</span>
              <h3>Vision</h3>
              <p>
                A world where every wall holds something meaningful — an original, not an imitation.
              </p>
            </article>
            <article className="mission__card">
              <span className="mission__roman">III.</span>
              <h3>Promise</h3>
              <p>
                Fair pay for artists, honest materials, and museum-grade care from studio to doorstep.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ==================== PROCESS — TIMELINE ==================== */}
      <section className="process">
        <div className="container">
          <header className="section-head">
            <span className="eyebrow">— Chapter II · The Ritual</span>
            <h2 className="display">
              From whisper<br />
              <em>to wall.</em>
            </h2>
          </header>

          <ol className="process__list">
            <li className="process__step">
              <span className="process__num">01</span>
              <div className="process__body">
                <h3>Inspiration</h3>
                <p>A walk, a colour, a memory at dusk. The seed of the painting.</p>
              </div>
              <span className="process__line" aria-hidden="true"></span>
            </li>
            <li className="process__step">
              <span className="process__num">02</span>
              <div className="process__body">
                <h3>Sketching</h3>
                <p>Loose lines map composition and rhythm before pigment enters.</p>
              </div>
              <span className="process__line" aria-hidden="true"></span>
            </li>
            <li className="process__step">
              <span className="process__num">03</span>
              <div className="process__body">
                <h3>Painting</h3>
                <p>Layers of colour build depth, atmosphere, and quiet.</p>
              </div>
              <span className="process__line" aria-hidden="true"></span>
            </li>
            <li className="process__step">
              <span className="process__num">04</span>
              <div className="process__body">
                <h3>Final Touches</h3>
                <p>Signature, varnish, a pause. The painting signs its own name.</p>
              </div>
              <span className="process__line" aria-hidden="true"></span>
            </li>
            <li className="process__step">
              <span className="process__num">05</span>
              <div className="process__body">
                <h3>Your Home</h3>
                <p>Museum-wrapped and delivered. Unbox, hang, breathe.</p>
              </div>
              <span className="process__line" aria-hidden="true"></span>
            </li>
          </ol>
        </div>
      </section>
    </main>
  );
}
