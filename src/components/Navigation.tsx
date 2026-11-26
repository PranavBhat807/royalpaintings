"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function Navigation() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { totalCount, setIsCartOpen } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/shop", label: "Shop" },
    { href: "/contact", label: "Contact Us" },
  ];

  return (
    <header className={`nav ${isScrolled ? "is-scrolled" : ""}`} id="nav">
      <div className="nav__wrap">
        <Link href="/" className="brand" data-cursor="link" onClick={closeMenu}>
          <Image
            src="/Logo.jpeg"
            alt="Artz Logo"
            width={38}
            height={38}
            className="brand__logo-img"
            priority
          />
          <span className="brand__text">
            <span className="brand__name">Artz</span>
            <span className="brand__sub">Celestial Atelier</span>
          </span>
        </Link>

        <nav
          className={`nav__menu ${isOpen ? "is-open" : ""}`}
          id="navMenu"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav__link ${isActive ? "is-active" : ""}`}
                data-cursor="link"
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Cart Trigger */}
        <button
          type="button"
          className="nav__cart-btn"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Open shopping cart with ${totalCount} items`}
          data-cursor="link"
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
          <span className="nav__cart-label">Cart</span>
          {totalCount > 0 && (
            <span className="nav__cart-badge">{totalCount}</span>
          )}
        </button>

        <Link
          href="/shop"
          className="btn-gold nav__cta"
          data-magnetic
          data-cursor="link"
          onClick={closeMenu}
        >
          <span>Enter Gallery</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>

        <button
          className={`nav__burger ${isOpen ? "is-open" : ""}`}
          id="navBurger"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}
