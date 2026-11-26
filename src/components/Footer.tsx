"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link href="/" className="brand brand--light" data-cursor="link">
            <svg className="brand__mark" viewBox="0 0 40 40" aria-hidden="true">
              <path
                d="M20 4c-8 8-12 15-12 22s4 14 12 20c8-6 12-13 12-20s-4-14-12-22z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path d="M20 8v28" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="20" cy="20" r="2.5" fill="currentColor" />
            </svg>
            <span className="brand__text">
              <span className="brand__name">Auraleaf</span>
              <span className="brand__sub">Celestial Atelier</span>
            </span>
          </Link>
          <p>
            Original handmade paintings, crafted slowly in a Bengaluru atelier. Where colour becomes memory.
          </p>
          <div className="social">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" data-cursor="link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" data-cursor="link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 3h-3a5 5 0 0 0-5 5v3H7v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" aria-label="Pinterest" data-cursor="link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="9" />
                <path d="M8 20l4-9M12 8a3 3 0 1 1 0 6" />
              </svg>
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Navigate</h4>
          <ul>
            <li><Link href="/" data-cursor="link">Home</Link></li>
            <li><Link href="/about" data-cursor="link">About Us</Link></li>
            <li><Link href="/shop" data-cursor="link">Shop</Link></li>
            <li><Link href="/contact" data-cursor="link">Contact Us</Link></li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Customer</h4>
          <ul>
            <li><Link href="/contact" data-cursor="link">Shipping Information</Link></li>
            <li><Link href="/contact" data-cursor="link">Returns &amp; Refunds</Link></li>
            <li><Link href="/contact" data-cursor="link">Privacy Policy</Link></li>
          </ul>
        </div>

        <div className="footer__col footer__news">
          <h4>The List</h4>
          <p>New collections and studio notes. Quietly delivered.</p>
          <form className="news" id="newsletterForm" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={subscribed ? "Welcome to the list." : "your@email.com"}
              aria-label="Email address"
              required
            />
            <button type="submit" aria-label="Subscribe to newsletter" data-cursor="link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>© 2026 Auraleaf Artistry · All Rights Reserved</span>
          <span>
            Designed &amp; Developed by{" "}
            <a
              href="https://www.zemyst.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="zemyst-credit"
            >
              Zemyst
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
