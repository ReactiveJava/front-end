export type Product = {
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  currency: string;
  stock: number;
  imageUrl?: string;
  updatedAt: string;
};

export type ProductEvent = {
  type: string;
  product: Product;
  timestamp: string;
};

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  currency: string;
  quantity: number;
  imageUrl?: string;
};

export type Cart = {
  userId: string;
  items: CartItem[];
  total: number;
  currency: string;
  updatedAt: string;
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  userId: string;
  status: 'CREATED' | 'PAID' | 'FAILED' | 'SHIPPED' | 'CANCELLED';
  total: number;
  currency: string;
  paymentMethod: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type PaymentSession = {
  paymentId: string;
  status: 'INITIATED' | 'PROCESSING' | 'PAID' | 'FAILED';
  redirectUrl: string;
};

export type Payment = {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  status: 'INITIATED' | 'PROCESSING' | 'PAID' | 'FAILED';
  provider: string;
  providerSessionId?: string;
  createdAt: string;
  updatedAt: string;
};

export type NotificationEvent = {
  userId: string;
  type: string;
  message: string;
  payload: Record<string, unknown>;
  timestamp: string;
};

export type AdminMetrics = {
  ordersPerMinute: number;
  paymentsSuccess: number;
  paymentsFailed: number;
  successRate: number;
  timestamp: string;
};
