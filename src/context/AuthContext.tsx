"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_INR_CURRENCY } from "@/lib/currency";
import type { SafeUser } from "@/types/auth";
import type { CurrencyState } from "@/types/currency";

interface AuthContextType {
  user: SafeUser | null;
  currency: CurrencyState;
  setUser: (user: SafeUser | null) => void;
  setAuthSession: (user: SafeUser | null, currency?: CurrencyState) => void;
  refreshUser: () => Promise<SafeUser | null>;
  logout: () => Promise<void>;
  isLoggingOut: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  initialUser,
  initialCurrency = DEFAULT_INR_CURRENCY,
  children,
}: {
  initialUser: SafeUser | null;
  initialCurrency?: CurrencyState;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(initialUser);
  const [currency, setCurrency] = useState<CurrencyState>(initialCurrency);
  const [prevInitialUser, setPrevInitialUser] = useState<SafeUser | null>(
    initialUser
  );
  const [prevInitialCurrency, setPrevInitialCurrency] =
    useState<CurrencyState>(initialCurrency);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (prevInitialUser !== initialUser) {
    setPrevInitialUser(initialUser);
    setUser(initialUser);
  }

  if (prevInitialCurrency !== initialCurrency) {
    setPrevInitialCurrency(initialCurrency);
    setCurrency(initialCurrency);
  }

  const setAuthSession = useCallback(
    (nextUser: SafeUser | null, nextCurrency?: CurrencyState) => {
      setUser(nextUser);
      if (nextCurrency) {
        setCurrency(nextCurrency);
      } else if (!nextUser) {
        setCurrency(DEFAULT_INR_CURRENCY);
      }
    },
    []
  );

  const refreshUser = useCallback(async (): Promise<SafeUser | null> => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        user?: SafeUser | null;
        currency?: CurrencyState;
      };
      const nextUser = data.user ?? null;
      setUser(nextUser);
      setCurrency(data.currency ?? DEFAULT_INR_CURRENCY);
      return nextUser;
    } catch {
      return null;
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setCurrency(DEFAULT_INR_CURRENCY);
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        currency,
        setUser,
        setAuthSession,
        refreshUser,
        logout,
        isLoggingOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
