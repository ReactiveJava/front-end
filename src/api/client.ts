import type {
  AdminMetrics,
  Cart,
  NotificationEvent,
  Order,
  Payment,
  PaymentSession,
  Product
} from './types';

const PRODUCT_BASE = import.meta.env.VITE_API_PRODUCT ?? 'http://localhost:8081';
const ORDER_BASE = import.meta.env.VITE_API_ORDER ?? 'http://localhost:8082';
const PAYMENT_BASE = import.meta.env.VITE_API_PAYMENT ?? 'http://localhost:8083';
const NOTIFICATION_BASE = import.meta.env.VITE_API_NOTIFICATION ?? 'http://localhost:8084';
const ADMIN_BASE = import.meta.env.VITE_API_ADMIN ?? 'http://localhost:8086';

const jsonHeaders = {
  'Content-Type': 'application/json'
};

const buildQuery = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
};

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || response.statusText);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  listProducts: (params: {
    query?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    size?: number;
  }) =>
    fetchJson<Product[]>(
      `${PRODUCT_BASE}/api/products${buildQuery({
        query: params.query,
        category: params.category,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        page: params.page ?? 0,
        size: params.size ?? 12
      })}`
    ),
  getCart: (userId: string) => fetchJson<Cart>(`${ORDER_BASE}/api/cart/${userId}`),
  addCartItem: (userId: string, productId: string, quantity: number) =>
    fetchJson<Cart>(`${ORDER_BASE}/api/cart/${userId}/items`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ productId, quantity })
    }),
  updateCartItem: (userId: string, productId: string, quantity: number) =>
    fetchJson<Cart>(`${ORDER_BASE}/api/cart/${userId}/items/${productId}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ quantity })
    }),
  removeCartItem: (userId: string, productId: string) =>
    fetchJson<Cart>(`${ORDER_BASE}/api/cart/${userId}/items/${productId}`, {
      method: 'DELETE'
    }),
  clearCart: (userId: string) =>
    fetchJson<void>(`${ORDER_BASE}/api/cart/${userId}`, {
      method: 'DELETE'
    }),
  createOrder: (payload: {
    userId: string;
    shippingAddress: {
      fullName: string;
      phone: string;
      addressLine: string;
      city: string;
      postalCode: string;
    };
    paymentMethod: string;
  }) =>
    fetchJson<Order>(`${ORDER_BASE}/api/orders`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload)
    }),
  getOrders: (userId: string) =>
    fetchJson<Order[]>(`${ORDER_BASE}/api/orders${buildQuery({ userId })}`),
  initiatePayment: (orderId: string, paymentMethod: string) =>
    fetchJson<PaymentSession>(`${PAYMENT_BASE}/api/payments`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ orderId, paymentMethod })
    }),
  getPayment: (paymentId: string) =>
    fetchJson<Payment>(`${PAYMENT_BASE}/api/payments/${paymentId}`),
  listTransactions: (params: { orderId?: string; status?: string }) =>
    fetchJson<Payment[]>(
      `${ADMIN_BASE}/api/admin/transactions${buildQuery({
        orderId: params.orderId,
        status: params.status
      })}`
    ),
  adminTransactionsStream: (params: { orderId?: string; status?: string }) =>
    `${ADMIN_BASE}/api/admin/transactions/stream${buildQuery({
      orderId: params.orderId,
      status: params.status
    })}`,
  notificationStream: (userId: string) => `${NOTIFICATION_BASE}/api/notifications/stream/${userId}`,
  cartStream: (userId: string) => `${ORDER_BASE}/api/cart/stream/${userId}`,
  productStream: () => `${PRODUCT_BASE}/api/products/stream`,
  adminMetricsStream: () => `${ADMIN_BASE}/api/admin/metrics/stream`
};

export type { AdminMetrics, NotificationEvent };
