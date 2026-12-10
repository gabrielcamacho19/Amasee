/**
 * Cliente del backend Amasee (API en server/).
 * La URL se configura con VITE_API_URL (ver .env.example);
 * por defecto apunta al servidor local en http://localhost:4000.
 */

const API_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000'
).replace(/\/$/, '');

export const apiUrl = API_URL;

export interface OrderCustomer {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  department: string;
  notes: string;
}

export interface OrderItemPayload {
  productId: string;
  presentation: string;
  grind: string;
  qty: number;
}

export interface CreateOrderResponse {
  order: {
    number: string;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    status: string;
    items: unknown[];
  };
  payment: {
    provider: string;
    status: string;
    reference: string;
    checkoutUrl: string | null;
    clientSecret: string | null;
    simulated: boolean;
  };
}

export interface ChatResponse {
  reply: string;
  intent: string;
  quickReplies: string[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      throw new Error(String(data.error || `Error del servidor (${res.status})`));
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

export function createOrder(payload: {
  customer: OrderCustomer;
  items: OrderItemPayload[];
  paymentMethod: string;
  promoCode?: string;
}): Promise<CreateOrderResponse> {
  return request<CreateOrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function sendContact(payload: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ ok: boolean; id: number }> {
  return request('/api/contact', { method: 'POST', body: JSON.stringify(payload) });
}

export function sendNewsletter(email: string): Promise<{
  ok: boolean;
  id: number;
  alreadySubscribed: boolean;
  promoCode: string;
  discountRate: number;
}> {
  return request('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function sendChat(sessionId: string, message: string): Promise<ChatResponse> {
  return request<ChatResponse>('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ sessionId, message }),
  });
}
