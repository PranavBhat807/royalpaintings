"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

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
