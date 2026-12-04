export interface CurrencyState {
  currencyCode: string;
  currencySymbol: string;
  exchangeRate: number;
  rateDate: string | null;
  isConverted: boolean;
  requestedCurrencyCode: string | null;
  fallbackToInr: boolean;
}
