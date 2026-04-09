export type UserRole = 'buyer' | 'seller';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
}

export type ProductStatus = 'upcoming' | 'active' | 'closed';
export type PaymentStatus = 'pending' | 'paid';

export interface Product {
  id: string;
  name: string;
  description: string;
  imageURL: string;
  startingPrice: number;
  currentBid: number;
  highestBidderId: string | null;
  sellerId: string;
  status: ProductStatus;
  paymentStatus?: PaymentStatus;
  endTime: string; // ISO 8601
  createdAt: string; // ISO 8601
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  finalPrice: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  orderDate: string; // ISO 8601
}

export interface Bid {
  id: string;
  productId: string;
  bidderId: string;
  bidderName: string;
  amount: number;
  timestamp: string; // ISO 8601
}

export interface WishlistItem {
  productId: string;
  addedAt: string; // ISO 8601
}
