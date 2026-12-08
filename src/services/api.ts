import {
  BRAND_CONFIG,
  CUSTOMER_REVIEWS_DATA,
  PERFUMES_DATA,
  SCENT_WORLDS_DATA,
} from '../data/storeData';
import {
  ContactInquiryRequest,
  ContactInquiryResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  CreateReviewRequest,
  CustomerReview,
  Perfume,
  PromoValidationRequest,
  PromoValidationResponse,
  ScentWorld,
} from '../types/store';

/**
 * ============================================================================
 * AFRAIL FRAGRANCE — CENTRALIZED API INTEGRATION FILE
 * ============================================================================
 * Is ek file me apni sari backend APIs configure karein.
 *
 * KAISE USE KAREIN:
 * 1. `.env` me `VITE_API_BASE_URL=https://api.yourdomain.com/v1` set karein
 *    YA neeche `API_CONFIG.BASE_URL` direct update karein.
 * 2. Live APIs on karne ke liye `API_CONFIG.USE_LIVE_API` ko `true` karein.
 * 3. Har function ke upar exact REQUEST PAYLOAD (jo API ko jayega) aur
 *    RESPONSE PAYLOAD (jo API se wapas aayega) comments me likha hai.
 * ============================================================================
 */

export const API_CONFIG = {
  /** Base URL of your backend server (e.g. "https://api.afrailfragrance.com/api") */
  BASE_URL: (import.meta.env.VITE_API_BASE_URL as string | undefined) || '',

  /**
   * false = Local fallback data (`src/data/storeData.ts`) use hoga.
   * true  = Niche diye gaye real HTTP endpoints call honge aur unka response UI par show hoga.
   */
  USE_LIVE_API: Boolean(import.meta.env.VITE_API_BASE_URL),

  /** Default headers sent with every API request */
  HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
};

/**
 * Sabhi API endpoints ek jagah defined hain. Agar aapke backend URLs mukhtalif hain
 * to sirf yahan path change karein.
 */
export const API_ENDPOINTS = {
  PERFUMES_LIST: '/perfumes',
  PERFUME_DETAIL: (id: string) => `/perfumes/${id}`,
  SCENT_WORLDS: '/categories/scent-worlds',
  REVIEWS_LIST: '/reviews',
  SUBMIT_REVIEW: '/reviews',
  VALIDATE_PROMO: '/promo/validate',
  CREATE_ORDER: '/orders',
  SUBMIT_CONTACT: '/contact',
};

/**
 * Generic HTTP request helper with JSON parsing and error handling.
 */
async function requestJson<TResponse>(
  endpoint: string,
  options: RequestInit = {}
): Promise<TResponse> {
  const url = `${API_CONFIG.BASE_URL.replace(/\/$/, '')}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...API_CONFIG.HEADERS,
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `API request failed (${response.status})`);
  }

  return (await response.json()) as TResponse;
}

/**
 * Helper to unwrap either `[...]` OR `{ data: [...] }` backend envelope formats.
 */
function unwrapList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === 'object' && 'data' in raw && Array.isArray((raw as { data: unknown }).data)) {
    return (raw as { data: T[] }).data;
  }
  return [];
}

/* ============================================================================
 * 1. GET ALL PERFUMES (Catalog + Prices + Notes)
 * ============================================================================
 * METHOD: GET  -> `${BASE_URL}/perfumes`
 *
 * REQUEST PAYLOAD (Query Params optional):
 *   None (Ya optional query e.g. ?gender=Men&family=Oud%20%26%20Wood)
 *
 * RESPONSE PAYLOAD (200 OK) — Array<Perfume> ya { data: Array<Perfume> }:
 * [
 *   {
 *     "id": "sovereign-oud",
 *     "name": "Sovereign Oud",
 *     "subtitle": "Signature Reserve",
 *     "gender": "Men",                 // "Men" | "Women" | "Unisex"
 *     "family": "Oud & Wood",          // "Oud & Wood" | "Botanical" | "Amber & Spice" | "Citrus Noir"
 *     "concentration": "Extrait de Parfum",
 *     "oilPercentage": "32%",
 *     "longevity": "12–14 hrs",
 *     "sillage": "Enveloping",
 *     "origin": "Assam Oud & Grasse Blending",
 *     "shortNote": "Smoked agarwood, black cardamom, and velvety dark labdanum.",
 *     "description": "Full perfume description...",
 *     "perfumerNote": "Perfumer's craftsmanship note...",
 *     "topNotes": ["Black Cardamom", "Pink Pepper", "Bitter Cypress"],
 *     "heartNotes": ["Aged Assam Oud", "Smoked Incense", "Turkish Rose"],
 *     "baseNotes": ["Labdanum Resin", "Black Amber", "Sandalwood"],
 *     "volumes": [
 *       { "size": "50 ml", "price": 195, "inStock": true },
 *       { "size": "100 ml", "price": 285, "inStock": true }
 *     ],
 *     "image": "https://cdn.example.com/sovereign-oud.jpg",
 *     "featuredTag": "House Flagship"  // Optional
 *   }
 * ]
 */
export async function fetchPerfumes(): Promise<Perfume[]> {
  if (!API_CONFIG.USE_LIVE_API) {
    return PERFUMES_DATA;
  }
  const raw = await requestJson<unknown>(API_ENDPOINTS.PERFUMES_LIST, { method: 'GET' });
  const list = unwrapList<Perfume>(raw);
  return list.length > 0 ? list : PERFUMES_DATA;
}

/* ============================================================================
 * 2. GET SINGLE PERFUME DETAILS
 * ============================================================================
 * METHOD: GET  -> `${BASE_URL}/perfumes/:id`
 *
 * REQUEST PAYLOAD:
 *   Path param `id` (string), e.g. "sovereign-oud"
 *
 * RESPONSE PAYLOAD (200 OK):
 *   Single `Perfume` object ya `{ data: Perfume }`
 */
export async function fetchPerfumeById(id: string): Promise<Perfume | null> {
  if (!API_CONFIG.USE_LIVE_API) {
    return PERFUMES_DATA.find((p) => p.id === id) ?? null;
  }
  const raw = await requestJson<Perfume | { data: Perfume }>(
    API_ENDPOINTS.PERFUME_DETAIL(id),
    { method: 'GET' }
  );
  if (raw && typeof raw === 'object' && 'data' in raw) {
    return raw.data;
  }
  return raw as Perfume;
}

/* ============================================================================
 * 3. GET SCENT WORLDS / CATEGORY CARDS (Home Page)
 * ============================================================================
 * METHOD: GET  -> `${BASE_URL}/categories/scent-worlds`
 *
 * REQUEST PAYLOAD:
 *   None
 *
 * RESPONSE PAYLOAD (200 OK) — Array<ScentWorld> ya { data: Array<ScentWorld> }:
 * [
 *   {
 *     "gender": "Men",                 // "Men" | "Women" | "Unisex"
 *     "title": "For Men",
 *     "subtitle": "Oud & Tailored Woods",
 *     "description": "Smoked Assam agarwood, Atlas cedar shavings...",
 *     "startingPrice": 170,
 *     "image": "https://cdn.example.com/men-category.jpg"
 *   }
 * ]
 */
export async function fetchScentWorlds(): Promise<ScentWorld[]> {
  if (!API_CONFIG.USE_LIVE_API) {
    return SCENT_WORLDS_DATA;
  }
  const raw = await requestJson<unknown>(API_ENDPOINTS.SCENT_WORLDS, { method: 'GET' });
  const list = unwrapList<ScentWorld>(raw);
  return list.length > 0 ? list : SCENT_WORLDS_DATA;
}

/* ============================================================================
 * 4. GET CUSTOMER REVIEWS (Home Page Reviews Section)
 * ============================================================================
 * METHOD: GET  -> `${BASE_URL}/reviews`
 *
 * REQUEST PAYLOAD:
 *   None
 *
 * RESPONSE PAYLOAD (200 OK) — Array<CustomerReview> ya { data: Array<CustomerReview> }:
 * [
 *   {
 *     "id": "rev-1",
 *     "reviewerName": "Tariq Mahmood",
 *     "reviewerContext": "Architect · Dubai",
 *     "perfumeId": "sovereign-oud",
 *     "perfumeName": "Sovereign Oud",
 *     "volume": "100 ml Extrait",
 *     "rating": 5,
 *     "comment": "Replaced my everyday evening oud after one wear..."
 *   }
 * ]
 */
export async function fetchCustomerReviews(): Promise<CustomerReview[]> {
  if (!API_CONFIG.USE_LIVE_API) {
    return CUSTOMER_REVIEWS_DATA;
  }
  const raw = await requestJson<unknown>(API_ENDPOINTS.REVIEWS_LIST, { method: 'GET' });
  const list = unwrapList<CustomerReview>(raw);
  return list.length > 0 ? list : CUSTOMER_REVIEWS_DATA;
}

/* ============================================================================
 * 5. VALIDATE PROMO CODE (Checkout Page)
 * ============================================================================
 * METHOD: POST -> `${BASE_URL}/promo/validate`
 *
 * REQUEST PAYLOAD (JSON Body jo API ko jayega):
 * {
 *   "code": "AFRAIL10",
 *   "subtotal": 285
 * }
 *
 * RESPONSE PAYLOAD (200 OK jo API se aayega):
 * {
 *   "valid": true,
 *   "code": "AFRAIL10",
 *   "discountPercent": 10,
 *   "discountAmount": 29,
 *   "message": "10% Afrail House privilege applied."
 * }
 */
export async function validatePromoCode(
  payload: PromoValidationRequest
): Promise<PromoValidationResponse> {
  if (!API_CONFIG.USE_LIVE_API) {
    const normalized = payload.code.trim().toUpperCase();
    if (normalized === BRAND_CONFIG.defaultPromoCode) {
      return {
        valid: true,
        code: normalized,
        discountPercent: 10,
        discountAmount: Math.round(payload.subtotal * 0.1),
        message: '10% Afrail House privilege applied.',
      };
    }
    return {
      valid: false,
      code: normalized,
      discountPercent: 0,
      discountAmount: 0,
      message: `Invalid code. Try ${BRAND_CONFIG.defaultPromoCode} for 10% off.`,
    };
  }

  return requestJson<PromoValidationResponse>(API_ENDPOINTS.VALIDATE_PROMO, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ============================================================================
 * 6. CREATE ORDER / CHECKOUT PAYOUT (Checkout Page)
 * ============================================================================
 * METHOD: POST -> `${BASE_URL}/orders`
 *
 * REQUEST PAYLOAD (JSON Body jo Checkout submit par API ko jayega):
 * {
 *   "customerName": "Zayd Afrail",
 *   "email": "zayd@example.com",
 *   "phone": "+92 300 1234567",
 *   "streetAddress": "House 14, Emerald Boulevard",
 *   "city": "Karachi",
 *   "postalCode": "75500",
 *   "deliveryTier": "standard",       // "standard" | "priority"
 *   "paymentMethod": "cod",           // "cod" | "card"
 *   "cardLastFour": "4242",           // Optional (sirf agar paymentMethod === "card")
 *   "promoCode": "AFRAIL10",          // Optional
 *   "items": [
 *     {
 *       "perfumeId": "sovereign-oud",
 *       "name": "Sovereign Oud",
 *       "size": "50 ml",
 *       "unitPrice": 195,
 *       "quantity": 1
 *     }
 *   ],
 *   "subtotal": 195,
 *   "discount": 0,
 *   "shippingFee": 18,
 *   "totalAmount": 213
 * }
 *
 * RESPONSE PAYLOAD (200 / 201 OK jo API se wapas aayega):
 * {
 *   "orderNumber": "AF-4821",
 *   "status": "Confirmed — Preparing Shipment",
 *   "paymentStatus": "pending_cod",   // "pending_cod" | "paid" | "authorized"
 *   "customerName": "Zayd Afrail",
 *   "email": "zayd@example.com",
 *   "phone": "+92 300 1234567",
 *   "fullAddress": "House 14, Emerald Boulevard, Karachi 75500",
 *   "deliveryTier": "Standard Insured Courier",
 *   "paymentMethod": "Cash on Delivery (COD)",
 *   "subtotal": 195,
 *   "discount": 0,
 *   "shipping": 18,
 *   "total": 213,
 *   "items": [...]
 * }
 */
export async function createOrder(
  payload: CreateOrderRequest,
  bagItemsSnapshot: CreateOrderResponse['items']
): Promise<CreateOrderResponse> {
  if (!API_CONFIG.USE_LIVE_API) {
    const orderNum = `AF-${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      orderNumber: orderNum,
      status: 'Confirmed — Preparing Shipment',
      paymentStatus: payload.paymentMethod === 'cod' ? 'pending_cod' : 'paid',
      customerName: payload.customerName,
      email: payload.email,
      phone: payload.phone,
      fullAddress: `${payload.streetAddress}, ${payload.city} ${payload.postalCode}`,
      deliveryTier:
        payload.deliveryTier === 'priority'
          ? 'Priority Air Express'
          : 'Standard Insured Courier',
      paymentMethod:
        payload.paymentMethod === 'cod'
          ? 'Cash on Delivery (COD)'
          : `Card Ending •••• ${(payload.cardLastFour || '0000').slice(-4)}`,
      subtotal: payload.subtotal,
      discount: payload.discount,
      shipping: payload.shippingFee,
      total: payload.totalAmount,
      items: bagItemsSnapshot,
    };
  }

  return requestJson<CreateOrderResponse>(API_ENDPOINTS.CREATE_ORDER, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ============================================================================
 * 7. SUBMIT CONTACT US INQUIRY (Contact Us Page)
 * ============================================================================
 * METHOD: POST -> `${BASE_URL}/contact`
 *
 * REQUEST PAYLOAD (JSON Body jo Contact form submit par API ko jayega):
 * {
 *   "name": "Amina Khan",
 *   "email": "amina@example.com",
 *   "topic": "Perfume Inquiry: Sovereign Oud",
 *   "message": "Do you ship sample discovery sets internationally?"
 * }
 *
 * RESPONSE PAYLOAD (200 / 201 OK jo API se wapas aayega):
 * {
 *   "success": true,
 *   "ticketId": "INQ-9042",
 *   "message": "Our Afrail Fragrance concierge team will reply within one business day."
 * }
 */
export async function submitContactInquiry(
  payload: ContactInquiryRequest
): Promise<ContactInquiryResponse> {
  if (!API_CONFIG.USE_LIVE_API) {
    return {
      success: true,
      ticketId: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      message: `Thank you, ${payload.name}. Our Afrail Fragrance concierge team will reply to ${payload.email} within one business day.`,
    };
  }

  return requestJson<ContactInquiryResponse>(API_ENDPOINTS.SUBMIT_CONTACT, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ============================================================================
 * 8. SUBMIT CUSTOMER REVIEW FOR A PRODUCT
 * ============================================================================
 * METHOD: POST -> `${BASE_URL}/reviews`
 */
export async function submitReview(
  payload: CreateReviewRequest,
  perfumeName: string
): Promise<CustomerReview> {
  if (!API_CONFIG.USE_LIVE_API) {
    return {
      id: `rev-${Math.floor(1000 + Math.random() * 9000)}`,
      reviewerName: payload.reviewerName,
      reviewerContext: payload.reviewerContext || 'Verified Customer',
      perfumeId: payload.perfumeId,
      perfumeName,
      volume: payload.volume,
      rating: payload.rating,
      comment: payload.comment,
    };
  }

  return requestJson<CustomerReview>(API_ENDPOINTS.SUBMIT_REVIEW, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
