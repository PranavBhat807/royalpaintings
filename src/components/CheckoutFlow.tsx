"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart, CartItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import {
  formatConvertedPrice,
  formatCurrencyPrice,
  formatINR,
} from "@/lib/currency";
import type { Product } from "@/types/product";

interface OrderData {
  orderId: string;
  orderDate: string;
  items: CartItem[];
  totalAmount: number;
  originalCurrency: string;
  displayCurrency: string;
  displayCurrencySymbol: string;
  exchangeRate: number;
  exchangeRateDate: string | null;
  convertedTotalAmount: number;
  totalItemsCount: number;
  fullName: string;
  address: string;
  pincode: string;
  mobile: string;
  email: string;
  paymentMethod: string;
}

export default function CheckoutFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productIdParam = searchParams.get("productId");
  const { user, currency } = useAuth();

  const {
    cartItems,
    addToCart,
    clearCart,
    totalPrice: cartTotalPrice,
    totalCount: cartTotalCount,
    removeFromCart,
    updateQuantity,
    updateCustomization,
  } = useCart();

  const [openCustomId, setOpenCustomId] = useState<number | null>(null);

  // If user came via /checkout?productId=X and product is not in cart yet, fetch from DB API and add it
  useEffect(() => {
    if (!productIdParam) return;
    const prodId = Number(productIdParam);
    if (!Number.isInteger(prodId) || prodId <= 0) return;
    if (cartItems.some((item) => item.product.id === prodId)) return;

    let cancelled = false;
    fetch(`/api/products/${prodId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { product?: Product } | null) => {
        if (!cancelled && data?.product) {
          addToCart(data.product, false);
        }
      })
      .catch(() => {
        // Ignore transient lookup errors
      });

    return () => {
      cancelled = true;
    };
  }, [productIdParam, cartItems, addToCart]);

  // Form states
  const [fullName, setFullName] = useState(user?.name ?? "");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");

  // Error states
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Order placed confirmation state
  const [confirmedOrder, setConfirmedOrder] = useState<OrderData | null>(null);

  const validate = () => {
    const errs: { [key: string]: string } = {};

    if (!fullName.trim()) {
      errs.fullName = "Please enter your full name.";
    }

    if (!address.trim()) {
      errs.address = "Please provide your complete delivery address.";
    } else if (address.trim().length < 10) {
      errs.address = "Please include building/flat, street, and landmark.";
    }

    const pinClean = pincode.trim();
    if (!pinClean) {
      errs.pincode = "Please enter your 6-digit postal pincode.";
    } else if (!/^\d{6}$/.test(pinClean)) {
      errs.pincode = "Please enter a valid 6-digit Indian postal pincode.";
    }

    const mobClean = mobile.trim();
    if (!mobClean) {
      errs.mobile = "Please enter your mobile phone number.";
    } else if (
      !/^\+?[\d\s\-()]{6,20}$/.test(mobClean) ||
      mobClean.replace(/\D/g, "").length < 6
    ) {
      errs.mobile = "Please enter a valid mobile / phone number.";
    }

    const emailClean = email.trim();
    if (!emailClean) {
      errs.email = "Please enter your email ID.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      errs.email = "Please enter a valid email address.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!validate()) return;
    if (cartItems.length === 0) return;

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          address: address.trim(),
          pincode: pincode.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          items: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            ...(item.customizationNote
              ? { customizationNote: item.customizationNote }
              : {}),
          })),
        }),
      });

      if (res.status === 401) {
        const target = productIdParam
          ? `/checkout?productId=${encodeURIComponent(productIdParam)}`
          : "/checkout";
        router.push(`/signin?redirect=${encodeURIComponent(target)}`);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        order?: OrderData;
        error?: string;
        fieldErrors?: { [key: string]: string };
      };

      if (!res.ok || !data.order) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          data.error || "Unable to place your order right now. Please try again."
        );
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Network error while reserving your artworks. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render Confirmation Screen when order is placed
  if (confirmedOrder) {
    return (
      <section className="order-confirm">
        <div className="container">
          <div className="order-confirm__card">
            <div className="order-confirm__badge" aria-hidden="true">
              ✓
            </div>
            <span className="order-confirm__ref">Order Placed Successfully</span>
            <h1 className="display order-confirm__title">
              Thank you,<br />
              <em>{confirmedOrder.fullName}.</em>
            </h1>
            <p className="order-confirm__subtitle">
              Your {confirmedOrder.totalItemsCount === 1 ? "canvas has" : `${confirmedOrder.totalItemsCount} canvases have`} been reserved from our Bengaluru atelier.
              Our curator will dispatch your order in museum-grade packaging with signed Certificate of Authenticity.
            </p>

            <div className="order-confirm__details-box">
              <div className="order-confirm__row">
                <span className="order-confirm__label">Order Reference</span>
                <span className="order-confirm__val order-confirm__val--gold">
                  {confirmedOrder.orderId}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Order Date</span>
                <span className="order-confirm__val">{confirmedOrder.orderDate}</span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Artworks Ordered</span>
                <span className="order-confirm__val">
                  {confirmedOrder.items
                    .map(
                      (item) =>
                        `${item.product.title} (×${item.quantity})${
                          item.customizationNote
                            ? ` [Custom: ${item.customizationNote}]`
                            : ""
                        }`
                    )
                    .join(", ")}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Payment Mode</span>
                <span className="order-confirm__val order-confirm__val--gold">
                  Cash On Delivery
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Amount Due on Delivery</span>
                <span className="order-confirm__val order-confirm__val--gold">
                  {formatCurrencyPrice(
                    confirmedOrder.convertedTotalAmount,
                    confirmedOrder.displayCurrency,
                    confirmedOrder.displayCurrencySymbol
                  )}
                  {confirmedOrder.displayCurrency !== "INR" && (
                    <span className="order-confirm__sub-inr">
                      {" "}
                      ({formatINR(confirmedOrder.totalAmount)} base INR)
                    </span>
                  )}
                </span>
              </div>
              {confirmedOrder.displayCurrency !== "INR" && (
                <div className="order-confirm__row">
                  <span className="order-confirm__label">Reference Rate</span>
                  <span className="order-confirm__val">
                    1 INR = {confirmedOrder.exchangeRate}{" "}
                    {confirmedOrder.displayCurrency}
                    {confirmedOrder.exchangeRateDate
                      ? ` (${confirmedOrder.exchangeRateDate})`
                      : ""}
                    {" · "}Reference rate only
                  </span>
                </div>
              )}
              <div className="order-confirm__row">
                <span className="order-confirm__label">Delivery Address</span>
                <span className="order-confirm__val">
                  {confirmedOrder.address}, PIN: {confirmedOrder.pincode}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Customer Contact</span>
                <span className="order-confirm__val">
                  {confirmedOrder.mobile} · {confirmedOrder.email}
                </span>
              </div>
              <div className="order-confirm__row">
                <span className="order-confirm__label">Estimated Arrival</span>
                <span className="order-confirm__val" style={{ color: "#5bb381" }}>
                  3 – 5 Business Days (Insured Courier)
                </span>
              </div>
            </div>

            <div className="order-confirm__actions">
              <Link href="/shop" className="btn-gold" data-magnetic data-cursor="link">
                <span>Explore More Works</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/" className="btn-ghost" data-cursor="link">
                <span>Return Home</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // If cart is empty and no product was found
  if (cartItems.length === 0) {
    return (
      <section className="checkout-section">
        <div className="container" style={{ textAlign: "center", padding: "5rem 0" }}>
          <span style={{ fontSize: "2.5rem", color: "var(--gold)", display: "block", marginBottom: "1rem" }}>
            ✦
          </span>
          <h2 className="display" style={{ fontSize: "2rem", marginBottom: "1rem" }}>
            Your Cart is Empty
          </h2>
          <p style={{ color: "var(--ink-dim)", marginBottom: "2rem", maxWidth: "420px", marginInline: "auto" }}>
            Please select at least one handmade original from our atelier collection before proceeding to checkout.
          </p>
          <Link href="/shop" className="btn-gold" data-cursor="link">
            <span>Explore Collection</span>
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
      </section>
    );
  }

  // Render Checkout Form & Order Summary
  return (
    <section className="checkout-section">
      <div className="container">
        <Link href="/shop" className="checkout-nav-back" data-cursor="link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            style={{ width: "14px", height: "14px" }}
          >
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
          <span>Return to Gallery</span>
        </Link>

        <div className="checkout-grid">
          {/* LEFT COLUMN: ORDER SUMMARY & PAYMENT METHOD */}
          <div className="checkout-summary-card">
            <h3>Order Summary ({cartTotalCount} {cartTotalCount === 1 ? "Piece" : "Pieces"})</h3>

            {/* List of Cart Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
              {cartItems.map(({ product, quantity, customizationNote }) => (
                <div key={product.id} className="checkout-item" style={{ marginBottom: "0" }}>
                  <div className="checkout-item__thumb">
                    <Image
                      src={product.image}
                      alt={product.alt}
                      width={90}
                      height={90}
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                  <div className="checkout-item__details" style={{ flex: 1 }}>
                    <span className="checkout-item__cat">
                      {product.category}
                    </span>
                    <h4>{product.title}</h4>
                    <p className="checkout-item__spec">
                      Quantity: {quantity}
                      {product.dimensions ? ` · ${product.dimensions}` : ""} ·
                      Stretched Canvas
                    </p>
                    {customizationNote && (
                      <p className="cart-item__custom-note">
                        <strong>Customization:</strong> {customizationNote}
                      </p>
                    )}
                    <button
                      type="button"
                      className="tile__desc-toggle"
                      onClick={() =>
                        setOpenCustomId((prev) =>
                          prev === product.id ? null : product.id
                        )
                      }
                      data-cursor="link"
                    >
                      {openCustomId === product.id
                        ? "Done editing customization"
                        : customizationNote
                        ? "Edit customization instructions"
                        : "Want to Customize This Painting?"}
                    </button>
                    {openCustomId === product.id && (
                      <div className="tile__custom-box" style={{ marginTop: "0.45rem" }}>
                        <textarea
                          rows={2}
                          maxLength={1000}
                          placeholder="e.g. Change colours, modify dimensions, change frame..."
                          value={customizationNote ?? ""}
                          onChange={(e) =>
                            updateCustomization(product.id, e.target.value)
                          }
                          data-cursor="link"
                        />
                      </div>
                    )}
                    <p className="checkout-item__price">
                      {formatConvertedPrice(product.price * quantity, currency)}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>
                    <div className="qty-picker">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-item__remove"
                      onClick={() => removeFromCart(product.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations - NOTE: Studio Insured Delivery FREE & Certificate INCLUDED removed as requested */}
            <div className="checkout-calc">
              <div className="checkout-calc__row">
                <span>Artworks Total ({cartTotalCount} items)</span>
                <span>{formatConvertedPrice(cartTotalPrice, currency)}</span>
              </div>
              {currency.isConverted && (
                <>
                  <div className="checkout-calc__row">
                    <span>Base Atelier Total (INR)</span>
                    <span>{formatINR(cartTotalPrice)}</span>
                  </div>
                  <div className="checkout-calc__row">
                    <span>
                      Reference Rate ({currency.rateDate ?? "latest"})
                    </span>
                    <span>
                      1 INR = {currency.exchangeRate} {currency.currencyCode}
                    </span>
                  </div>
                </>
              )}
              <div className="checkout-calc__total">
                <span>Total Payable ({currency.currencyCode})</span>
                <span className="checkout-calc__total-price">
                  {formatConvertedPrice(cartTotalPrice, currency)}
                </span>
              </div>
              {currency.isConverted && (
                <p className="currency-ref-note currency-ref-note--compact">
                  Converted prices use Frankfurter reference rates as of{" "}
                  {currency.rateDate ?? "latest available"} and are not live
                  transaction quotes.
                </p>
              )}
              {currency.fallbackToInr && currency.requestedCurrencyCode && (
                <p className="currency-ref-note currency-ref-note--compact">
                  Conversion for {currency.requestedCurrencyCode} is unavailable;
                  prices remain in INR.
                </p>
              )}
            </div>

            {/* Payment Method Section: CASH ON DELIVERY DEFAULT & ONLY */}
            <div className="payment-method-box">
              <span className="payment-method-box__title">
                Payment Method (Cash On Delivery)
              </span>

              <div className="cod-card">
                <div className="cod-card__head">
                  <label className="cod-card__radio-label">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={true}
                      readOnly
                    />
                    <span>Cash On Delivery (COD)</span>
                  </label>
                  <span className="cod-card__badge">Default &amp; Exclusive</span>
                </div>
                <p className="cod-card__desc">
                  Inspect your painting in person before handing payment to the delivery partner at your doorstep.
                </p>
              </div>

              <div className="payment-disabled-notice">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  style={{ width: "14px", height: "14px", flexShrink: 0 }}
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
                <span>
                  Online payments (Card, UPI, Net Banking) are disabled. Only Cash On Delivery is available.
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: DELIVERY & CUSTOMER DETAILS FORM */}
          <div className="checkout-formwrap">
            <h2>Delivery Details</h2>
            <p className="checkout-formwrap__sub">
              Please enter your destination details. All paintings are packaged slowly with museum-grade care.
            </p>

            <form onSubmit={handleSubmit} noValidate className="cform">
              {submitError && (
                <div className="auth-alert" role="alert">
                  {submitError}
                </div>
              )}
              {/* 1. Full Name */}
              <div className="fld">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="e.g. Radhika Varma"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: "" }));
                    }
                  }}
                  className={errors.fullName ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                {errors.fullName && (
                  <small className="fld__err">{errors.fullName}</small>
                )}
              </div>

              {/* 2. Email ID */}
              <div className="fld">
                <label htmlFor="email">Email ID</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="radhika@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }
                  }}
                  className={errors.email ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                {errors.email && (
                  <small className="fld__err">{errors.email}</small>
                )}
              </div>

              {/* 3. Mobile Number */}
              <div className="fld">
                <label htmlFor="mobile">Mobile Number</label>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  placeholder="e.g. +91 9876543210 or international number"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (errors.mobile) {
                      setErrors((prev) => ({ ...prev, mobile: "" }));
                    }
                  }}
                  className={errors.mobile ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                {errors.mobile && (
                  <small className="fld__err">{errors.mobile}</small>
                )}
              </div>

              {/* 4. Delivery Address */}
              <div className="fld">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  placeholder="Flat / House No., Apartment / Society, Street & Area Landmark"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) {
                      setErrors((prev) => ({ ...prev, address: "" }));
                    }
                  }}
                  className={errors.address ? "is-error" : ""}
                  required
                  data-cursor="link"
                ></textarea>
                {errors.address && (
                  <small className="fld__err">{errors.address}</small>
                )}
              </div>

              {/* 5. Pincode */}
              <div className="fld">
                <label htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  name="pincode"
                  type="text"
                  placeholder="e.g. 560001 (6 digits)"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value);
                    if (errors.pincode) {
                      setErrors((prev) => ({ ...prev, pincode: "" }));
                    }
                  }}
                  className={errors.pincode ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                {errors.pincode && (
                  <small className="fld__err">{errors.pincode}</small>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="btn-gold btn-gold--lg btn-gold--block"
                disabled={isSubmitting}
                data-magnetic
                data-cursor="link"
                style={{ marginTop: "1rem" }}
              >
                <span>
                  {isSubmitting
                    ? "Reserving Canvases..."
                    : `Confirm Order with Cash On Delivery (${formatConvertedPrice(
                        cartTotalPrice,
                        currency
                      )})`}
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

              {/* Trust Badges */}
              <div className="checkout-trust-row">
                <div className="trust-item">
                  <strong>✦ 100% Original</strong>
                  <span>Handcrafted slowly by Bengalurian studio artists</span>
                </div>
                <div className="trust-item">
                  <strong>✦ Doorstep Verification</strong>
                  <span>Inspect your paintings before handing cash</span>
                </div>
                <div className="trust-item">
                  <strong>✦ Secure Courier</strong>
                  <span>Multi-layer crate protection with tracker</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
