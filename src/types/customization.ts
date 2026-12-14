export const REQUEST_STATUSES = [
  "Pending",
  "Reviewing",
  "Accepted",
  "Rejected",
  "Completed",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export function isValidRequestStatus(value: string): value is RequestStatus {
  return (REQUEST_STATUSES as readonly string[]).includes(value);
}

export const CUSTOM_PAINTING_STYLES = [
  "Abstract",
  "Landscape",
  "Portrait",
  "Traditional",
  "Other",
] as const;

export type CustomPaintingStyle = (typeof CUSTOM_PAINTING_STYLES)[number];

export interface AdminPaintingCustomization {
  id: number;
  orderId: number;
  userId: number;
  productId: number;
  productTitle: string;
  instructions: string;
  status: RequestStatus;
  createdAt: string;
}

export interface AdminOrderItem {
  productId: number;
  title: string;
  category: string;
  unitPriceInr: number;
  convertedUnitPrice?: number;
  displayCurrency?: string;
  quantity: number;
  customizationNote?: string | null;
}

export interface AdminOrder {
  id: number;
  orderRef: string;
  userId: number;
  userName: string;
  userEmail: string;
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  pincode: string;
  items: AdminOrderItem[];
  totalAmountInr: number;
  displayCurrency: string;
  convertedTotalAmount: number | null;
  exchangeRate: number;
  paymentMethod: string;
  createdAt: string;
  customizations: AdminPaintingCustomization[];
}

export interface AdminCustomPaintingRequest {
  id: number;
  requestRef: string;
  userId: number;
  accountName: string;
  accountEmail: string;
  customerName: string;
  customerEmail: string;
  title: string;
  description: string;
  dimensions: string;
  style: string;
  medium: string | null;
  budget: string | null;
  referenceImageUrl: string | null;
  status: RequestStatus;
  createdAt: string;
}
