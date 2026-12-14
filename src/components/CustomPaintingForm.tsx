"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CUSTOM_PAINTING_STYLES } from "@/types/customization";

interface SubmittedRequest {
  id: number;
  requestRef: string;
  title: string;
  style: string;
  dimensions: string;
  status: string;
  referenceImageUrl: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomPaintingForm() {
  const router = useRouter();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.name ?? "");
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [style, setStyle] = useState<string>(CUSTOM_PAINTING_STYLES[0]);
  const [medium, setMedium] = useState("");
  const [budget, setBudget] = useState("");
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (submitError) setSubmitError("");
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!customerName.trim()) {
      errs.customerName = "Please enter your name.";
    }
    if (!customerEmail.trim()) {
      errs.customerEmail = "Please enter your email address.";
    } else if (!EMAIL_RE.test(customerEmail.trim())) {
      errs.customerEmail = "Please enter a valid email address.";
    }
    if (!title.trim()) {
      errs.title = "Please enter a painting title or concept.";
    }
    if (!description.trim()) {
      errs.description = "Please describe your desired painting.";
    } else if (description.trim().length < 15) {
      errs.description =
        "Please provide at least 15 characters describing your vision.";
    }
    if (!dimensions.trim()) {
      errs.dimensions = "Please specify your preferred dimensions.";
    }
    if (!style) {
      errs.style = "Please select a painting style.";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!user) {
      router.push("/signin?redirect=%2Fcustom-painting");
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("customerName", customerName.trim());
      formData.append("customerEmail", customerEmail.trim());
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("dimensions", dimensions.trim());
      formData.append("style", style);
      if (medium.trim()) formData.append("medium", medium.trim());
      if (budget.trim()) formData.append("budget", budget.trim());
      if (referenceImage) formData.append("referenceImage", referenceImage);

      const res = await fetch("/api/custom-paintings", {
        method: "POST",
        body: formData,
      });

      if (res.status === 401) {
        router.push("/signin?redirect=%2Fcustom-painting");
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        request?: SubmittedRequest;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.request) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(
          data.error || "Unable to submit your custom painting request."
        );
        return;
      }

      setSubmitted(data.request);
      setTitle("");
      setDescription("");
      setDimensions("");
      setStyle(CUSTOM_PAINTING_STYLES[0]);
      setMedium("");
      setBudget("");
      setReferenceImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error while submitting request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="order-confirm">
        <div className="container">
          <div className="order-confirm__card">
            <div className="order-confirm__badge" aria-hidden="true">
              ✓
            </div>
            <span className="order-confirm__ref">
              Custom Request Received
            </span>
            <h2 className="display order-confirm__title">
              Commission noted,<br />
              <em>{customerName || "Collector"}.</em>
            </h2>
            <p className="order-confirm__subtitle">
              Our Bengaluru studio curators have received your bespoke painting
              brief and will review your concept, dimensions, and reference details.
            </p>

            <div className="order-confirm__details-box">
              <div className="order-confirm__row">
                <span className="order-confirm__label">Request Reference</span>
                <span className="order-confirm__val order-confirm__val--gold">
                  {submitted.requestRef}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Concept</span>
                <span className="order-confirm__val">{submitted.title}</span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Style &amp; Size</span>
                <span className="order-confirm__val">
                  {submitted.style} · {submitted.dimensions}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Status</span>
                <span className="order-confirm__val order-confirm__val--gold">
                  {submitted.status}
                </span>
              </div>
            </div>

            <div className="order-confirm__actions">
              <button
                type="button"
                className="btn-gold"
                onClick={() => setSubmitted(null)}
                data-cursor="link"
              >
                <span>Submit Another Request</span>
              </button>
              <Link href="/shop" className="btn-ghost" data-cursor="link">
                <span>Browse Gallery</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="contact">
      <div className="container contact__grid">
        <aside className="contact__info">
          <h2 className="contact__h2">Bespoke Commissions</h2>
          <p style={{ color: "var(--ink-dim)", lineHeight: 1.75, marginBottom: "1.75rem" }}>
            Share your wall dimensions, mood, palette, and optional reference imagery.
            Every commissioned canvas is hand-painted from scratch in our Bengaluru studio.
          </p>

          <ul className="info">
            <li>
              <span className="info__label">Styles</span>
              <em>Abstract, Landscape, Portrait, Traditional &amp; Custom</em>
            </li>
            <li>
              <span className="info__label">Turnaround</span>
              <em>2 – 4 Weeks Depending on Scale</em>
            </li>
            <li>
              <span className="info__label">Reference Upload</span>
              <em>Optional JPG, PNG, or WebP (Max 5 MB)</em>
            </li>
          </ul>
        </aside>

        <div className="contact__formwrap">
          <h2 className="contact__h2">Request a Custom Painting</h2>

          {!user && (
            <div
              className="cform__ok is-shown"
              style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}
            >
              <span>Please sign in to link this commission request to your account.</span>
              <Link
                href="/signin?redirect=%2Fcustom-painting"
                className="auth-card__link"
                data-cursor="link"
              >
                Sign In
              </Link>
            </div>
          )}

          {submitError && (
            <div className="auth-alert" role="alert">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="cform">
            <div className="fld">
              <label htmlFor="cpName">Customer Name</label>
              <input
                id="cpName"
                type="text"
                placeholder="Your full name"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  clearFieldError("customerName");
                }}
                className={fieldErrors.customerName ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.customerName && (
                <small className="fld__err">{fieldErrors.customerName}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpEmail">Email</label>
              <input
                id="cpEmail"
                type="email"
                placeholder="you@example.com"
                value={customerEmail}
                onChange={(e) => {
                  setCustomerEmail(e.target.value);
                  clearFieldError("customerEmail");
                }}
                className={fieldErrors.customerEmail ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.customerEmail && (
                <small className="fld__err">{fieldErrors.customerEmail}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpTitle">Painting Title or Concept</label>
              <input
                id="cpTitle"
                type="text"
                placeholder="e.g. Midnight Monsoon over Bengaluru"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearFieldError("title");
                }}
                className={fieldErrors.title ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.title && (
                <small className="fld__err">{fieldErrors.title}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpStyle">Preferred Painting Style</label>
              <select
                id="cpStyle"
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value);
                  clearFieldError("style");
                }}
                data-cursor="link"
                style={{
                  padding: "1rem 0",
                  borderBottom: "1px solid var(--line-soft)",
                  background: "var(--bg-2)",
                  color: "var(--ink)",
                  fontFamily: "var(--f-display)",
                  fontSize: "1.05rem",
                }}
              >
                {CUSTOM_PAINTING_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {fieldErrors.style && (
                <small className="fld__err">{fieldErrors.style}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpDimensions">Preferred Dimensions</label>
              <input
                id="cpDimensions"
                type="text"
                placeholder="e.g. 36 × 48 inches"
                value={dimensions}
                onChange={(e) => {
                  setDimensions(e.target.value);
                  clearFieldError("dimensions");
                }}
                className={fieldErrors.dimensions ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.dimensions && (
                <small className="fld__err">{fieldErrors.dimensions}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpMedium">Preferred Medium / Material (Optional)</label>
              <input
                id="cpMedium"
                type="text"
                placeholder="e.g. Oil on stretched linen, Textured acrylic with gold leaf"
                value={medium}
                onChange={(e) => {
                  setMedium(e.target.value);
                  clearFieldError("medium");
                }}
                data-cursor="link"
              />
            </div>

            <div className="fld">
              <label htmlFor="cpBudget">Budget (Optional)</label>
              <input
                id="cpBudget"
                type="text"
                placeholder="e.g. ₹10,000 – ₹18,000"
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  clearFieldError("budget");
                }}
                data-cursor="link"
              />
            </div>

            <div className="fld">
              <label htmlFor="cpDescription">Detailed Description</label>
              <textarea
                id="cpDescription"
                rows={4}
                placeholder="Describe colours, composition, subjects, mood, and the room where it will hang..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearFieldError("description");
                }}
                className={fieldErrors.description ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.description && (
                <small className="fld__err">{fieldErrors.description}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="cpRefImage">Reference Image (Optional, Max 5 MB)</label>
              <input
                ref={fileInputRef}
                id="cpRefImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setReferenceImage(e.target.files?.[0] ?? null)}
                data-cursor="link"
              />
            </div>

            <button
              type="submit"
              className="btn-gold btn-gold--lg btn-gold--block"
              disabled={isSubmitting}
              data-magnetic
              data-cursor="link"
            >
              <span>
                {!user
                  ? "Sign In to Submit Request"
                  : isSubmitting
                  ? "Submitting Commission Brief..."
                  : "Submit Custom Painting Request"}
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
