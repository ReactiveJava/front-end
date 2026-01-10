import type { NotificationEvent, Order, Payment } from './api/types';

export const formatCurrency = (price: number, currency: string) =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency }).format(price);

const orderStatusLabels: Record<string, string> = {
  CREATED: 'Создан',
  PAID: 'Оплачен',
  FAILED: 'Ошибка оплаты',
  SHIPPED: 'Отправлен',
  CANCELLED: 'Отменен'
};

export const formatOrderStatus = (status?: Order['status'] | string) =>
  orderStatusLabels[status ?? ''] ?? (status ?? '—');

const paymentStatusLabels: Record<string, string> = {
  INITIATED: 'Инициализирован',
  PROCESSING: 'В обработке',
  PAID: 'Оплачен',
  FAILED: 'Ошибка'
};

export const formatPaymentStatus = (status?: Payment['status'] | string) =>
  paymentStatusLabels[status ?? ''] ?? (status ?? '—');

const eventTypeLabels: Record<string, string> = {
  ORDER_CREATED: 'Заказ создан',
  ORDER_STATUS: 'Статус заказа',
  PAYMENT_PAID: 'Платеж успешен',
  PAYMENT_FAILED: 'Платеж не прошел',
  PAYMENT_PROCESSING: 'Платеж в обработке'
};

export const formatEventType = (type: string) => eventTypeLabels[type] ?? type;

const reasonLabels: Record<string, string> = {
  'Order created': 'Заказ создан',
  'Order status updated': 'Статус заказа обновлен',
  'Payment successful': 'Платеж успешен',
  'Payment failed': 'Платеж не прошел',
  'Bank rejected the payment': 'Банк отклонил платеж'
};

const readPayloadString = (payload: Record<string, unknown> | undefined, key: string) => {
  const value = payload?.[key];
  return typeof value === 'string' ? value : undefined;
};

export const formatEventMessage = (event: NotificationEvent) => {
  const orderId = readPayloadString(event.payload, 'orderId');
  const status = readPayloadString(event.payload, 'status');
  const orderLabel = orderId ? `заказу #${orderId.slice(0, 8)}` : 'заказу';

  switch (event.type) {
    case 'ORDER_CREATED':
      return orderId ? `Заказ #${orderId.slice(0, 8)} создан.` : 'Заказ создан.';
    case 'ORDER_STATUS':
      if (status) {
        const orderPart = orderId ? `заказа #${orderId.slice(0, 8)}` : 'заказа';
        return `Статус ${orderPart}: ${formatOrderStatus(status)}.`;
      }
      return 'Статус заказа обновлен.';
    case 'PAYMENT_PAID':
      return `Платеж по ${orderLabel} прошел успешно.`;
    case 'PAYMENT_PROCESSING':
      return `Платеж по ${orderLabel} в обработке.`;
    case 'PAYMENT_FAILED': {
      const reason = reasonLabels[event.message] ?? '';
      const extra = reason && reason !== 'Платеж не прошел' ? ` ${reason}.` : '';
      return `Платеж по ${orderLabel} не прошел.${extra}`;
    }
    default:
      return reasonLabels[event.message] ?? event.message;
  }
};
