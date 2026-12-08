export type ScentFamily = string;
export type PerfumeGender = string;
export type PageView = 'home' | 'shop' | 'about' | 'contact' | 'checkout';

export interface Perfume {
  id: string;
  perfume_name: string;
  description: string;
  notes: string;
  price_50ml: number;
  price_100ml: number;
  category_id: number;
  category_name: string;
  subcategory_id: number;
  subcategory_name: string;
  stock: number;
  images: string[];
  image: string;
}

export interface ScentWorld {
  gender: PerfumeGender;
  title: string;
  subtitle: string;
  description: string;
  startingPrice: number;
  image: string;
}

export interface CustomerReview {
  id: string;
  reviewerName: string;
  reviewerContext: string;
  perfumeId: string;
  perfumeName: string;
  volume: string;
  rating: number;
  comment: string;
}

export interface CreateReviewRequest {
  perfumeId: string;
  reviewerName: string;
  reviewerContext: string;
  volume: string;
  rating: number;
  comment: string;
}

export interface BagItem {
  key: string;
  perfumeId: string;
  name: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface PromoValidationRequest {
  code: string;
  subtotal: number;
}

export interface PromoValidationResponse {
  valid: boolean;
  code: string;
  discountPercent: number;
  discountAmount: number;
  message: string;
}

export interface CreateOrderRequest {
  customerName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  deliveryTier: 'standard' | 'priority';
  paymentMethod: 'cod' | 'card';
  cardLastFour?: string;
  promoCode?: string;
  items: {
    perfumeId: string;
    name: string;
    size: string;
    unitPrice: number;
    quantity: number;
  }[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
}

export interface CreateOrderResponse {
  orderNumber: string;
  status: string;
  paymentStatus: 'pending_cod' | 'paid' | 'authorized';
  customerName: string;
  email: string;
  phone: string;
  fullAddress: string;
  deliveryTier: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: BagItem[];
}

export interface ContactInquiryRequest {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactInquiryResponse {
  success: boolean;
  ticketId: string;
  message: string;
}
