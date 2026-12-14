import type { CurrencyState } from "@/types/currency";

export const DEFAULT_INR_CURRENCY: CurrencyState = {
  currencyCode: "INR",
  currencySymbol: "₹",
  exchangeRate: 1,
  rateDate: null,
  isConverted: false,
  requestedCurrencyCode: null,
  fallbackToInr: false,
};

export function convertPrice(
  originalPriceINR: number,
  exchangeRate: number
): number {
  if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) {
    return originalPriceINR;
  }
  return originalPriceINR * exchangeRate;
}

export function formatCurrencyPrice(
  amount: number,
  currencyCode: string,
  currencySymbol?: string
): string {
  const code = (currencyCode || "INR").trim().toUpperCase();
  const locale = code === "INR" ? "en-IN" : "en";
  const isWholeInr = code === "INR" && Number.isInteger(amount);

  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
      ...(isWholeInr ? { maximumFractionDigits: 0 } : {}),
    });

    if (!currencySymbol) {
      return formatter.format(amount);
    }

    return formatter
      .formatToParts(amount)
      .map((part) => (part.type === "currency" ? currencySymbol : part.value))
      .join("");
  } catch {
    const prefix = currencySymbol || `${code} `;
    return `${prefix}${amount.toFixed(isWholeInr ? 0 : 2)}`;
  }
}

export function formatINR(price: number): string {
  return "₹" + price.toLocaleString("en-IN");
}

export function formatConvertedPrice(
  originalPriceINR: number,
  currency: CurrencyState
): string {
  const converted = convertPrice(originalPriceINR, currency.exchangeRate);
  return formatCurrencyPrice(
    converted,
    currency.currencyCode,
    currency.currencySymbol
  );
}
