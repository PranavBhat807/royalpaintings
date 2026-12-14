"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatConvertedPrice } from "@/lib/currency";

export default function CartDrawer() {
  const router = useRouter();
  const { user, currency } = useAuth();
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    totalCount,
    totalPrice,
  } = useCart();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (!user) {
      router.push("/signin?redirect=%2Fcheckout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="cart-backdrop" onClick={() => setIsCartOpen(false)}>
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Cart"
      >
        {/* Drawer Header */}
        <div className="cart-drawer__header">
          <div className="cart-drawer__title-wrap">
            <h3>Atelier Cart</h3>
            <span className="cart-drawer__count-badge">
              {totalCount} {totalCount === 1 ? "Piece" : "Pieces"}
            </span>
          </div>
          <button
            className="cart-drawer__close"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            data-cursor="link"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Drawer Body: Cart Items */}
        <div className="cart-drawer__body">
          {cartItems.length === 0 ? (
            <div className="cart-drawer__empty">
              <span className="cart-drawer__empty-star" aria-hidden="true">
                ✦
              </span>
              <h4>Your cart is empty</h4>
              <p>
                Browse our collection of slow-made handmade originals waiting for a wall to call home.
              </p>
              <Link
                href="/shop"
                className="btn-gold"
                onClick={() => setIsCartOpen(false)}
                data-cursor="link"
              >
                <span>Browse Gallery</span>
              </Link>
            </div>
          ) : (
            <ul className="cart-drawer__items">
              {cartItems.map(({ product, quantity, customizationNote }) => (
                <li key={product.id} className="cart-item">
                  <div className="cart-item__media">
                    <Image
                      src={product.image}
                      alt={product.alt}
                      width={70}
                      height={70}
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                  <div className="cart-item__info">
                    <span className="cart-item__cat">{product.category}</span>
                    <h4 className="cart-item__title">{product.title}</h4>
                    {product.dimensions && (
                      <p className="cart-item__dimensions">
                        {product.dimensions}
                      </p>
                    )}
                    {customizationNote && (
                      <p className="cart-item__custom-note">
                        <strong>Customization:</strong> {customizationNote}
                      </p>
                    )}
                    <p className="cart-item__price">
                      {formatConvertedPrice(product.price, currency)}
                    </p>

                    <div className="cart-item__controls">
                      <div className="qty-picker">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          data-cursor="link"
                        >
                          −
                        </button>
                        <span>{quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity + 1)
                          }
                          aria-label="Increase quantity"
                          data-cursor="link"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => removeFromCart(product.id)}
                        data-cursor="link"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer: Total & Checkout CTA */}
        {cartItems.length > 0 && (
          <div className="cart-drawer__footer">
            <div className="cart-drawer__summary">
              <span>Subtotal ({totalCount} items)</span>
              <strong className="cart-drawer__total-price">
                {formatConvertedPrice(totalPrice, currency)}
              </strong>
            </div>
            {currency.isConverted && (
              <p className="currency-ref-note currency-ref-note--compact">
                Reference rate ({currency.rateDate ?? "latest"}): 1 INR ={" "}
                {currency.exchangeRate} {currency.currencyCode} · Not a live transaction
                quote.
              </p>
            )}
            <p className="cart-drawer__cod-note">
              ✓ Cash On Delivery (COD) default for this order
            </p>
            <button
              type="button"
              className="btn-gold btn-gold--lg btn-gold--block"
              onClick={handleCheckout}
              data-cursor="link"
            >
              <span>Proceed to Checkout</span>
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
        )}
      </aside>
    </div>
  );
}
