"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const { totalCount, setIsCartOpen } = useCart();
  const { user, logout, isLoggingOut } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isProfileOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileOpen]);

  const closeMenu = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  const handleLogout = async () => {
    setIsProfileOpen(false);
    setIsOpen(false);
    await logout();
    if (pathname.startsWith("/checkout")) {
      router.push("/signin?redirect=%2Fcheckout");
    }
  };

  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || "U";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/shop", label: "Shop" },
    { href: "/custom-painting", label: "Custom Painting" },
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

          {!user && (
            <Link
              href="/signin"
              className={`nav__link nav__link--mobile-auth ${
                pathname.startsWith("/signin") || pathname.startsWith("/signup")
                  ? "is-active"
                  : ""
              }`}
              data-cursor="link"
              onClick={closeMenu}
            >
              Sign In
            </Link>
          )}
        </nav>

        {/* Cart Trigger */}
        <button
          type="button"
          className="nav__cart-btn"
          onClick={() => {
            setIsProfileOpen(false);
            setIsCartOpen(true);
          }}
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

        {/* Auth / Profile Control */}
        {user ? (
          <div className="nav__profile" ref={profileRef}>
            <button
              type="button"
              className="nav__profile-btn"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-label={`Account menu for ${user.name}`}
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              data-cursor="link"
            >
              <span>{userInitial}</span>
            </button>

            {isProfileOpen && (
              <div
                className="nav__profile-menu"
                role="menu"
                aria-label="User profile"
              >
                <div className="nav__profile-info">
                  <span className="nav__profile-eyebrow">Signed in as</span>
                  <strong className="nav__profile-name">{user.name}</strong>
                  <span className="nav__profile-email">{user.email}</span>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="nav__profile-logout"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  data-cursor="link"
                >
                  <span>{isLoggingOut ? "Signing Out..." : "Logout"}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/signin"
            className="nav__signin-btn"
            data-cursor="link"
            onClick={closeMenu}
          >
            Sign In
          </Link>
        )}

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
