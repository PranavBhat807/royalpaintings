"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import HeartButton from "./HeartButton";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatConvertedPrice } from "@/lib/currency";
import type { Product } from "@/types/product";

interface FeaturedRailProps {
  products: Product[];
}

export default function FeaturedRail({ products }: FeaturedRailProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { addToCart } = useCart();
  const { user, currency } = useAuth();
  const [customOpenIds, setCustomOpenIds] = useState<Record<number, boolean>>({});
  const [customNotes, setCustomNotes] = useState<Record<number, string>>({});

  const handleBuyNow = (item: Product) => {
    const target = `/checkout?productId=${item.id}`;
    const note = customNotes[item.id]?.trim() || undefined;
    addToCart(item, false, note);
    if (!user) {
      router.push(`/signin?redirect=${encodeURIComponent(target)}`);
      return;
    }

    router.push(target);
  };

  return (
    <div className="featured__stage" id="featuredStage">
      <div
        className="featured__rail"
        id="featuredRail"
        ref={railRef}
        style={{ overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none" }}
      >
        {products.map((item) => (
          <article
            key={item.id}
            className="artwork"
            data-cursor="view"
            style={{ scrollSnapAlign: "start" }}
          >
            <div className="artwork__media">
              <Image
                src={item.image}
                alt={item.alt}
                width={360}
                height={450}
                style={{ objectFit: "contain" }}
              />
              <span className="artwork__tag">
                {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
              </span>
              <HeartButton title={item.title} className="artwork__heart" />
            </div>
            <div className="artwork__meta">
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3>{item.title}</h3>
                <div className="artwork__price-row">
                  <span>{formatConvertedPrice(item.price, currency)}</span>
                  {item.dimensions && (
                    <p className="artwork__dimensions">{item.dimensions}</p>
                  )}
                </div>
                {item.description && (
                  <p className="artwork__description">{item.description}</p>
                )}
                <div className="tile__custom-wrap" style={{ marginTop: "0.4rem" }}>
                  <button
                    type="button"
                    className="tile__custom-trigger"
                    aria-expanded={Boolean(customOpenIds[item.id])}
                    onClick={() =>
                      setCustomOpenIds((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                    data-cursor="link"
                  >
                    <span>Want to Customize This Painting?</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className={customOpenIds[item.id] ? "is-open" : ""}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {customOpenIds[item.id] && (
                    <div className="tile__custom-box">
                      <textarea
                        rows={2}
                        maxLength={1000}
                        placeholder="e.g. Change colours, dimensions, frame..."
                        value={customNotes[item.id] ?? ""}
                        onChange={(e) =>
                          setCustomNotes((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        data-cursor="link"
                      />
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBuyNow(item)}
                className="btn-buy"
                data-cursor="link"
              >
                <span>Buy Now</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </article>
        ))}

        <article
          className="artwork artwork--cta"
          data-cursor="link"
          style={{ scrollSnapAlign: "start" }}
        >
          <Link href="/shop" className="artwork__cta">
            <span>View all</span>
            <strong>{products.length > 0 ? products.length : "Gallery"}</strong>
            <span className="artwork__cta-sub">Original works</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </article>
      </div>
      {currency.isConverted && (
        <div className="container">
          <p className="currency-ref-note">
            Showing converted prices in {currency.currencyCode} ({currency.currencySymbol}) ·
            Reference rate as of {currency.rateDate ?? "latest available"} (1 INR ={" "}
            {currency.exchangeRate} {currency.currencyCode}) · Not a live transaction quote.
          </p>
        </div>
      )}
    </div>
  );
}
