import { DEFAULT_INR_CURRENCY } from "@/lib/currency";
import {
  getCurrencySymbol,
  loadNationalityCurrencyList,
} from "@/lib/nationalityCurrency";
import type { CurrencyState } from "@/types/currency";
import type { SafeUser } from "@/types/auth";

interface CachedRateEntry {
  supported: boolean;
  rate: number;
  date: string | null;
  expiresAt: number;
}

declare global {
  var __artzRateCache: Map<string, CachedRateEntry> | undefined;
  var __artzRateInFlight: Map<string, Promise<CachedRateEntry>> | undefined;
}

const VALID_RATE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const UNSUPPORTED_CURRENCY_TTL_MS = 60 * 60 * 1000; // 1 hour
const TRANSIENT_ERROR_TTL_MS = 2 * 60 * 1000; // 2 minutes

function getRateCache(): Map<string, CachedRateEntry> {
  if (!globalThis.__artzRateCache) {
    globalThis.__artzRateCache = new Map();
  }
  return globalThis.__artzRateCache;
}

function getInFlightMap(): Map<string, Promise<CachedRateEntry>> {
  if (!globalThis.__artzRateInFlight) {
    globalThis.__artzRateInFlight = new Map();
  }
  return globalThis.__artzRateInFlight;
}

async function resolveCsvSymbol(currencyCode: string): Promise<string> {
  const code = currencyCode.trim().toUpperCase();
  const { items } = await loadNationalityCurrencyList();
  const match = items.find((item) => item.currencyCode === code);
  return match?.currencySymbol || getCurrencySymbol(code);
}

async function fetchFrankfurterEntry(
  targetCurrency: string
): Promise<CachedRateEntry> {
  const code = targetCurrency.trim().toUpperCase();
  const url = `https://api.frankfurter.dev/v2/rate/INR/${encodeURIComponent(
    code
  )}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (res.status === 400 || res.status === 404 || res.status === 422) {
      return {
        supported: false,
        rate: 1,
        date: null,
        expiresAt: Date.now() + UNSUPPORTED_CURRENCY_TTL_MS,
      };
    }

    if (!res.ok) {
      return {
        supported: false,
        rate: 1,
        date: null,
        expiresAt: Date.now() + TRANSIENT_ERROR_TTL_MS,
      };
    }

    const data = (await res.json()) as {
      date?: unknown;
      base?: unknown;
      quote?: unknown;
      rate?: unknown;
    };

    const rate = typeof data.rate === "number" ? data.rate : Number.NaN;
    const date = typeof data.date === "string" ? data.date : null;
    const quote =
      typeof data.quote === "string" ? data.quote.trim().toUpperCase() : "";

    if (!Number.isFinite(rate) || rate <= 0 || (quote && quote !== code)) {
      return {
        supported: false,
        rate: 1,
        date: null,
        expiresAt: Date.now() + TRANSIENT_ERROR_TTL_MS,
      };
    }

    return {
      supported: true,
      rate,
      date,
      expiresAt: Date.now() + VALID_RATE_TTL_MS,
    };
  } catch (err) {
    console.warn(`Frankfurter rate fetch failed for INR->${code}:`, err);
    return {
      supported: false,
      rate: 1,
      date: null,
      expiresAt: Date.now() + TRANSIENT_ERROR_TTL_MS,
    };
  }
}

export async function getCachedExchangeRate(
  targetCurrency: string
): Promise<CachedRateEntry> {
  const code = targetCurrency.trim().toUpperCase();
  const cache = getRateCache();
  const now = Date.now();

  const existing = cache.get(code);
  if (existing && existing.expiresAt > now) {
    return existing;
  }

  const inFlight = getInFlightMap();
  const pending = inFlight.get(code);
  if (pending) {
    return pending;
  }

  const promise = fetchFrankfurterEntry(code)
    .then((entry) => {
      cache.set(code, entry);
      return entry;
    })
    .finally(() => {
      inFlight.delete(code);
    });

  inFlight.set(code, promise);
  return promise;
}

export async function getCurrencyContextForUser(
  user: SafeUser | null
): Promise<CurrencyState> {
  const requestedCode = user?.currencyCode?.trim().toUpperCase() || null;

  if (!user || !requestedCode || requestedCode === "INR") {
    return {
      ...DEFAULT_INR_CURRENCY,
      requestedCurrencyCode: requestedCode,
    };
  }

  // Validate currency code format before calling Frankfurter
  if (!/^[A-Z]{3}$/.test(requestedCode)) {
    return {
      ...DEFAULT_INR_CURRENCY,
      requestedCurrencyCode: requestedCode,
      fallbackToInr: true,
    };
  }

  const [rateEntry, symbol] = await Promise.all([
    getCachedExchangeRate(requestedCode),
    resolveCsvSymbol(requestedCode),
  ]);

  if (!rateEntry.supported) {
    return {
      ...DEFAULT_INR_CURRENCY,
      requestedCurrencyCode: requestedCode,
      fallbackToInr: true,
    };
  }

  return {
    currencyCode: requestedCode,
    currencySymbol: symbol,
    exchangeRate: rateEntry.rate,
    rateDate: rateEntry.date,
    isConverted: true,
    requestedCurrencyCode: requestedCode,
    fallbackToInr: false,
  };
}
