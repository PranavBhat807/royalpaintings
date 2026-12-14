"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import HeartButton from "@/components/HeartButton";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatConvertedPrice } from "@/lib/currency";
import type { Product } from "@/types/product";

interface ShopGalleryProps {
  initialProducts: Product[];
  loadError?: string | null;
}

type CategoryFilter = "all" | "abstract" | "nature" | "landscape" | "floral" | "modern";
type SortOption = "default" | "low" | "high";

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "abstract", label: "Abstract" },
  { key: "nature", label: "Nature" },
  { key: "landscape", label: "Landscape" },
  { key: "floral", label: "Floral" },
  { key: "modern", label: "Modern" },
];

export default function ShopGallery({
  initialProducts,
  loadError = null,
}: ShopGalleryProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { user, currency } = useAuth();
  const [activeCat, setActiveCat] = useState<CategoryFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [customOpenIds, setCustomOpenIds] = useState<Record<number, boolean>>({});
  const [customNotes, setCustomNotes] = useState<Record<number, string>>({});

  const toggleDescription = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCustomize = (id: number) => {
    setCustomOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProducts = useMemo(() => {
    const list =
      activeCat === "all"
        ? [...initialProducts]
        : initialProducts.filter((p) => p.category === activeCat);

    if (sortOption === "low") {
      return [...list].sort((a, b) => a.price - b.price);
    } else if (sortOption === "high") {
      return [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [activeCat, sortOption, initialProducts]);

  const categoryLabel =
    activeCat === "all"
      ? "all works"
      : `“${activeCat.charAt(0).toUpperCase() + activeCat.slice(1)}” works`;

  return (
    <section className="shop">
      <div className="container">
        <div className="shop__toolbar">
          <div className="pill-group" role="tablist" aria-label="Filter by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                className={`pill ${activeCat === cat.key ? "is-active" : ""}`}
                onClick={() => setActiveCat(cat.key)}
                role="tab"
                aria-selected={activeCat === cat.key}
                data-cursor="link"
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="sortbox">
            <label htmlFor="sort" className="visually-hidden">
              Sort
            </label>
            <select
              id="sort"
              aria-label="Sort paintings"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              data-cursor="link"
            >
              <option value="default">Curator&apos;s pick</option>
              <option value="low">Price · Low to High</option>
              <option value="high">Price · High to Low</option>
            </select>
          </div>
        </div>

        <div className="shop__meta-row">
          <p className="shop__meta">
            Showing {categoryLabel} · {filteredProducts.length} piece
            {filteredProducts.length === 1 ? "" : "s"}
          </p>
          {currency.isConverted && (
            <p className="currency-ref-note">
              Prices in {currency.currencyCode} ({currency.currencySymbol}) · Reference
              rate as of {currency.rateDate ?? "latest"} (not a live transaction quote)
            </p>
          )}
          {currency.fallbackToInr && currency.requestedCurrencyCode && (
            <p className="currency-ref-note">
              Exchange rate unavailable for {currency.requestedCurrencyCode}; showing
              original INR prices.
            </p>
          )}
        </div>

        {loadError ? (
          <p className="shop__empty">{loadError}</p>
        ) : filteredProducts.length === 0 ? (
          <p className="shop__empty">
            No works here yet — check back soon or try another category.
          </p>
        ) : (
          <div className="mosaic" id="mosaic">
            {filteredProducts.map((p) => (
              <article key={p.id} className="tile" data-cursor="view">
                <div className="tile__media">
                  <Image
                    src={p.image}
                    alt={p.alt}
                    width={400}
                    height={500}
                    style={{ objectFit: "contain" }}
                    loading="lazy"
                  />
                  <span className="tile__cat">
                    {p.category.charAt(0).toUpperCase() + p.category.slice(1)}
                  </span>
                  <HeartButton title={p.title} className="tile__heart" />
                </div>
                <div className="tile__meta">
                  <h3 className="tile__title">{p.title}</h3>
                  <div className="tile__price-row">
                    <p className="tile__price">
                      {formatConvertedPrice(p.price, currency)}
                    </p>
                    {p.dimensions && (
                      <p className="tile__dimensions">{p.dimensions}</p>
                    )}
                  </div>
                  {p.description && (
                    <div className="tile__desc-wrap">
                      <p
                        className={`tile__description ${expandedIds[p.id] ? "is-expanded" : ""
                          }`}
                      >
                        {p.description}
                      </p>
                      {p.description.length > 85 && (
                        <button
                          type="button"
                          className="tile__desc-toggle"
                          onClick={() => toggleDescription(p.id)}
                          data-cursor="link"
                        >
                          {expandedIds[p.id] ? "Show less" : "Read more"}
                        </button>
                      )}
                    </div>
                  )}
                  <div className="tile__custom-wrap">
                    <button
                      type="button"
                      className="tile__custom-trigger"
                      aria-expanded={Boolean(customOpenIds[p.id])}
                      onClick={() => toggleCustomize(p.id)}
                      data-cursor="link"
                    >
                      <span>Want to Customize This Painting?</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        className={customOpenIds[p.id] ? "is-open" : ""}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                    {customOpenIds[p.id] && (
                      <div className="tile__custom-box">
                        <textarea
                          rows={2}
                          maxLength={1000}
                          placeholder="e.g. Change colours, modify dimensions, add/remove elements, change frame..."
                          value={customNotes[p.id] ?? ""}
                          onChange={(e) =>
                            setCustomNotes((prev) => ({
                              ...prev,
                              [p.id]: e.target.value,
                            }))
                          }
                          data-cursor="link"
                        />
                      </div>
                    )}
                  </div>
                  <div className="tile__actions">
                    <button
                      type="button"
                      className="btn-cart"
                      onClick={() =>
                        addToCart(p, true, customNotes[p.id]?.trim() || undefined)
                      }
                      data-cursor="link"
                      title="Add to Atelier Cart"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                      <span>Cart</span>
                    </button>
                    <button
                      type="button"
                      className="btn-buy"
                      onClick={() => {
                        const target = `/checkout?productId=${p.id}`;
                        const note = customNotes[p.id]?.trim() || undefined;
                        addToCart(p, false, note);
                        if (!user) {
                          router.push(`/signin?redirect=${encodeURIComponent(target)}`);
                          return;
                        }
                        router.push(target);
                      }}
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
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
