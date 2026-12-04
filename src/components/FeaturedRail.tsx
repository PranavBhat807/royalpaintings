"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import HeartButton from "./HeartButton";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { PRODUCTS, Product } from "@/data/products";
import { formatConvertedPrice } from "@/lib/currency";

interface FeaturedItem {
  id: number;
  title: string;
  category: string;
  price: string;
  image: string;
  alt: string;
}

const FEATURED: FeaturedItem[] = [
  {
    id: 1,
    title: "Whispering Woods",
    category: "Nature",
    price: "₹2,499",
    image: "/paint1.png",
    alt: "Whispering Woods painting",
  },
  {
    id: 2,
    title: "Sunset Reverie",
    category: "Landscape",
    price: "₹3,299",
    image: "/paint4.jpg",
    alt: "Sunset Reverie painting",
  },
  {
    id: 3,
    title: "Blue Serenity",
    category: "Abstract",
    price: "₹2,799",
    image: "/paint8.jpg",
    alt: "Blue Serenity painting",
  },
  {
    id: 4,
    title: "Blooming Silence",
    category: "Floral",
    price: "₹2,199",
    image: "/paint10.jpg",
    alt: "Blooming Silence painting",
  },
];

export default function FeaturedRail() {
  const railRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { addToCart } = useCart();
  const { user, currency } = useAuth();

  const getItemInrPrice = (item: FeaturedItem) =>
    PRODUCTS.find((p) => p.id === item.id)?.price ??
    parseInt(item.price.replace(/\D/g, ""), 10);

  const handleBuyNow = (item: (typeof FEATURED)[0]) => {
    const target = `/checkout?productId=${item.id}`;
    if (!user) {
      router.push(`/signin?redirect=${encodeURIComponent(target)}`);
      return;
    }

    const fullProduct = PRODUCTS.find((p) => p.id === item.id) || {
      id: item.id,
      title: item.title,
      category: item.category.toLowerCase() as Product["category"],
      price: parseInt(item.price.replace(/\D/g, ""), 10),
      image: item.image,
      alt: item.alt,
    };
    addToCart(fullProduct, false);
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
        {FEATURED.map((item) => (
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
              <span className="artwork__tag">{item.category}</span>
              <HeartButton title={item.title} className="artwork__heart" />
            </div>
            <div className="artwork__meta">
              <div>
                <h3>{item.title}</h3>
                <span>{formatConvertedPrice(getItemInrPrice(item), currency)}</span>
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
            <strong>42</strong>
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
