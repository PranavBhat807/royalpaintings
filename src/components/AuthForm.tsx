"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getSafeRedirectPath } from "@/lib/safeRedirect";
import NationalitySelect from "@/components/NationalitySelect";
import type { NationalityCurrencyOption } from "@/lib/nationalityCurrency";
import type { SafeUser } from "@/types/auth";
import type { CurrencyState } from "@/types/currency";

interface AuthFormProps {
  mode: "signin" | "signup";
  nationalityOptions?: NationalityCurrencyOption[];
  nationalityLoadError?: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthForm({
  mode,
  nationalityOptions = [],
  nationalityLoadError = null,
}: AuthFormProps) {
  const isSignUp = mode === "signup";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthSession } = useAuth();

  const redirectRaw = searchParams.get("redirect");
  const safeRedirect = getSafeRedirectPath(redirectRaw);
  const altHref = isSignUp
    ? redirectRaw
      ? `/signin?redirect=${encodeURIComponent(safeRedirect)}`
      : "/signin"
    : redirectRaw
    ? `/signup?redirect=${encodeURIComponent(safeRedirect)}`
    : "/signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedNationality, setSelectedNationality] =
    useState<NationalityCurrencyOption | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (formError) setFormError("");
  };

  const validateClient = (): boolean => {
    const errs: Record<string, string> = {};

    if (isSignUp) {
      if (!name.trim()) {
        errs.name = "Please enter your full name.";
      } else if (name.trim().length < 2) {
        errs.name = "Name must be at least 2 characters.";
      }
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      errs.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(cleanEmail)) {
      errs.email = "Please enter a valid email address.";
    }

    if (!password) {
      errs.password = isSignUp
        ? "Please create a password."
        : "Please enter your password.";
    } else if (isSignUp && password.length < 6) {
      errs.password = "Password must be at least 6 characters long.";
    }

    if (isSignUp) {
      if (nationalityLoadError || nationalityOptions.length === 0) {
        errs.nationality =
          nationalityLoadError ||
          "Nationality options are currently unavailable.";
      } else if (!selectedNationality) {
        errs.nationality =
          "Please select a valid nationality from the dropdown list.";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!validateClient()) return;

    setIsSubmitting(true);
    try {
      const endpoint = isSignUp ? "/api/auth/signup" : "/api/auth/signin";
      const payload = isSignUp
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
            nationality: selectedNationality?.nationality ?? "",
            currencyCode: selectedNationality?.currencyCode ?? "",
          }
        : {
            email: email.trim(),
            password,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        user?: SafeUser;
        currency?: CurrencyState;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.user) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          data.error ||
            (isSignUp
              ? "Unable to create your account. Please try again."
              : "Invalid email or password.")
        );
        return;
      }

      setAuthSession(data.user, data.currency);
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setFormError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">
          <div className="auth-card__head">
            <span className="eyebrow">
              {isSignUp ? "— Collector Registry" : "— Member Access"}
            </span>
            <h1 className="display auth-card__title">
              {isSignUp ? (
                <>
                  Create your <em>account.</em>
                </>
              ) : (
                <>
                  Welcome <em>back.</em>
                </>
              )}
            </h1>
            <p className="auth-card__sub">
              {isSignUp
                ? "Join Artz to reserve handmade originals and place Cash On Delivery orders."
                : redirectRaw
                ? "Please sign in to proceed with your artwork order."
                : "Sign in with your email and password to continue."}
            </p>
          </div>

          {formError && (
            <div className="auth-alert" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="cform">
            {isSignUp && (
              <div className="fld">
                <label htmlFor="authName">Name</label>
                <input
                  id="authName"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ananya Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                  className={fieldErrors.name ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                {fieldErrors.name && (
                  <small className="fld__err">{fieldErrors.name}</small>
                )}
              </div>
            )}

            <div className="fld">
              <label htmlFor="authEmail">Email</label>
              <input
                id="authEmail"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                className={fieldErrors.email ? "is-error" : ""}
                required
                data-cursor="link"
              />
              {fieldErrors.email && (
                <small className="fld__err">{fieldErrors.email}</small>
              )}
            </div>

            <div className="fld">
              <label htmlFor="authPassword">Password</label>
              <div className="fld__password-wrap">
                <input
                  id="authPassword"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  placeholder={
                    isSignUp ? "Minimum 6 characters" : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  className={fieldErrors.password ? "is-error" : ""}
                  required
                  data-cursor="link"
                />
                <button
                  type="button"
                  className="fld__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  data-cursor="link"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && (
                <small className="fld__err">{fieldErrors.password}</small>
              )}
            </div>

            {isSignUp && (
              <NationalitySelect
                options={nationalityOptions}
                loadError={nationalityLoadError}
                selectedOption={selectedNationality}
                onSelect={setSelectedNationality}
                error={fieldErrors.nationality}
                onClearError={() => clearFieldError("nationality")}
              />
            )}

            <button
              type="submit"
              className="btn-gold btn-gold--lg btn-gold--block"
              disabled={
                isSubmitting ||
                (isSignUp &&
                  (Boolean(nationalityLoadError) ||
                    nationalityOptions.length === 0))
              }
              data-magnetic
              data-cursor="link"
              style={{ marginTop: "0.5rem" }}
            >
              <span>
                {isSubmitting
                  ? isSignUp
                    ? "Creating Account..."
                    : "Signing In..."
                  : isSignUp
                  ? "Create Account"
                  : "Sign In"}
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

          <p className="auth-card__switch">
            {isSignUp ? "Already have an account?" : "New to Artz?"}{" "}
            <Link href={altHref} className="auth-card__link" data-cursor="link">
              {isSignUp ? "Sign In" : "Create an Account"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
