export interface SafeUser {
  id: number;
  name: string;
  email: string;
  nationality: string;
  currencyCode?: string | null;
  createdAt: string;
}
