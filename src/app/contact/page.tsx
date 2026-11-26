import type { Metadata } from "next";
import Image from "next/image";
import ParticleCanvas from "@/components/ParticleCanvas";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact — Auraleaf Artistry",
  description:
    "Get in touch with Auraleaf Artistry for custom paintings, commission enquiries, or atelier visits in Bengaluru.",
};

export default function ContactPage() {
  return (
    <main className="page-contact">
      {/* ==================== PAGE HERO ==================== */}
      <section className="page-hero page-hero--contact">
        <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
        <div className="container page-hero__inner">
          <span className="eyebrow hero__eyebrow">
            <i></i> Say Hello
          </span>
          <h1 className="display page-hero__title">
            Let&apos;s make<br />
            something <em>personal.</em>
          </h1>
          <p className="page-hero__lede">
            Commissions, gallery enquiries, or a quiet hello — we read every message ourselves.
          </p>
        </div>
      </section>

      {/* ==================== CONTACT ==================== */}
      <section className="contact">
        <div className="container contact__grid">
          <aside className="contact__info">
            <h2 className="contact__h2">Studio Details</h2>

            <ul className="info">
              <li>
                <span className="info__label">Email</span>
                <a href="mailto:hello@auraleafartistry.com" data-cursor="link">
                  hello@auraleafartistry.com
                </a>
              </li>
              <li>
                <span className="info__label">Phone</span>
                <a href="tel:+919876543210" data-cursor="link">
                  +91 98765 43210
                </a>
              </li>
              <li>
                <span className="info__label">Studio</span>
                <em>Bengaluru, Karnataka, India</em>
              </li>
              <li>
                <span className="info__label">Hours</span>
                <em>Mon – Sat · 10 AM – 7 PM IST</em>
              </li>
            </ul>

            <div className="contact__collage">
              <Image
                src="https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=700&q=85"
                alt="Painting in warm tones"
                width={350}
                height={350}
                style={{ objectFit: "cover" }}
              />
              <Image
                src="https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=700&q=85"
                alt="Paint detail on canvas"
                width={350}
                height={350}
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className="social social--dark">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                data-cursor="link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                data-cursor="link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M18 3h-3a5 5 0 0 0-5 5v3H7v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                data-cursor="link"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 20l4-9M12 8a3 3 0 1 1 0 6" />
                </svg>
              </a>
            </div>
          </aside>

          <ContactForm />
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section className="faq">
        <div className="container">
          <header className="section-head">
            <span className="eyebrow">— Good to Know</span>
            <h2 className="display">
              Frequently<br />
              <em>asked questions.</em>
            </h2>
          </header>

          <div className="faq__list">
            <details className="fq">
              <summary data-cursor="link">
                <span>Are all paintings handmade?</span>
                <i aria-hidden="true"></i>
              </summary>
              <div className="fq__body">
                <p>
                  Yes — every single work is 100% hand-painted in our studio. We never sell prints, reproductions, or AI-generated art.
                </p>
              </div>
            </details>
            <details className="fq">
              <summary data-cursor="link">
                <span>Do you offer custom paintings?</span>
                <i aria-hidden="true"></i>
              </summary>
              <div className="fq__body">
                <p>
                  Absolutely. We love commissions — share your size, palette, and mood, and we&apos;ll send a proposal within 48 hours.
                </p>
              </div>
            </details>
            <details className="fq">
              <summary data-cursor="link">
                <span>How long does delivery take?</span>
                <i aria-hidden="true"></i>
              </summary>
              <div className="fq__body">
                <p>
                  Ready works ship within 3–5 business days across India. Customs typically take 2–3 weeks depending on size.
                </p>
              </div>
            </details>
            <details className="fq">
              <summary data-cursor="link">
                <span>Can I request a specific size?</span>
                <i aria-hidden="true"></i>
              </summary>
              <div className="fq__body">
                <p>
                  Yes. We work in any dimension up to 6ft. Write to us with your wall measurements and we&apos;ll quote accordingly.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>
    </main>
  );
}
