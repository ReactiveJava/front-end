import {
  Button,
  Card,
  Container,
  Divider,
  Grid,
  Group,
  Radio,
  Stack,
  Text,
  TextInput,
  Title
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconArrowRight } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { api } from '../api/client';
import type { NotificationEvent, Order, PaymentSession } from '../api/types';
import { formatCurrency, formatPaymentStatus } from '../i18n';

const readPayloadString = (payload: Record<string, unknown> | undefined, key: string) => {
  const value = payload?.[key];
  return typeof value === 'string' ? value : undefined;
};

export const CheckoutPage = ({ userId, events }: { userId: string; events: NotificationEvent[] }) => {
  const queryClient = useQueryClient();
  const cartQuery = useQuery({
    queryKey: ['cart', userId],
    queryFn: () => api.getCart(userId)
  });
  const cart = cartQuery.data;

  const form = useForm({
    initialValues: {
      fullName: '',
      phone: '',
      addressLine: '',
      city: '',
      postalCode: '',
      paymentMethod: 'card'
    },
    validate: {
      fullName: (value) => (value.length < 2 ? 'Введите ФИО' : null),
      phone: (value) => (value.length < 6 ? 'Введите телефон' : null),
      addressLine: (value) => (value.length < 4 ? 'Введите адрес' : null),
      city: (value) => (value.length < 2 ? 'Введите город' : null),
      postalCode: (value) => (value.length < 3 ? 'Введите индекс' : null)
    }
  });

  const checkoutMutation = useMutation({
    mutationFn: async (values: typeof form.values) => {
      const order = await api.createOrder({
        userId,
        shippingAddress: {
          fullName: values.fullName,
          phone: values.phone,
          addressLine: values.addressLine,
          city: values.city,
          postalCode: values.postalCode
        },
        paymentMethod: values.paymentMethod
      });
      const payment = await api.initiatePayment(order.id, values.paymentMethod);
      return { order, payment } as { order: Order; payment: PaymentSession };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', userId] });
      queryClient.invalidateQueries({ queryKey: ['orders', userId] });
    }
  });

  const order = checkoutMutation.data?.order;
  const payment = checkoutMutation.data?.payment;
  const paymentStatus = useMemo(() => {
    if (!payment) {
      return undefined;
    }
    const paymentId = payment.paymentId;
    const orderId = order?.id;
    const match = events.find((event) => {
      if (!event.type.startsWith('PAYMENT_')) {
        return false;
      }
      const eventPaymentId = readPayloadString(event.payload, 'paymentId');
      const eventOrderId = readPayloadString(event.payload, 'orderId');
      return (paymentId && eventPaymentId === paymentId) || (orderId && eventOrderId === orderId);
    });
    if (!match) {
      return payment.status;
    }
    const status = readPayloadString(match.payload, 'status');
    if (status) {
      return status as PaymentSession['status'];
    }
    if (match.type === 'PAYMENT_PAID') {
      return 'PAID';
    }
    if (match.type === 'PAYMENT_FAILED') {
      return 'FAILED';
    }
    if (match.type === 'PAYMENT_PROCESSING') {
      return 'PROCESSING';
    }
    return payment.status;
  }, [events, order?.id, payment]);

  return (
    <Container size="lg" py="xl">
      <Title order={2} mb="xl">Оформление заказа</Title>
      <Grid>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card radius="xl" p="lg" withBorder>
            <form onSubmit={form.onSubmit((values) => checkoutMutation.mutate(values))}>
              <Stack gap="md">
                <Text fw={600}>Данные доставки</Text>
                <TextInput label="ФИО" {...form.getInputProps('fullName')} />
                <TextInput label="Телефон" {...form.getInputProps('phone')} />
                <TextInput label="Адрес" {...form.getInputProps('addressLine')} />
                <Group grow>
                  <TextInput label="Город" {...form.getInputProps('city')} />
                  <TextInput label="Индекс" {...form.getInputProps('postalCode')} />
                </Group>
                <Divider my="sm" />
                <Text fw={600}>Способ оплаты</Text>
                <Radio.Group {...form.getInputProps('paymentMethod')}>
                  <Group>
                    <Radio value="card" label="Карта" />
                    <Radio value="wallet" label="Кошелек" />
                  </Group>
                </Radio.Group>
                <Button
                  type="submit"
                  rightSection={<IconArrowRight size={18} />}
                  loading={checkoutMutation.isPending}
                  disabled={!cart || cart.items.length === 0}
                >
                  Оформить заказ
                </Button>
              </Stack>
            </form>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack gap="lg">
            <Card radius="xl" p="lg" withBorder>
              <Text fw={600} mb="md">Сводка заказа</Text>
              <Stack gap="xs">
                {cart?.items.map((item) => (
                  <Group key={item.productId} justify="space-between">
                    <Text size="sm">{item.name} x{item.quantity}</Text>
                    <Text size="sm">{formatCurrency(item.price * item.quantity, item.currency)}</Text>
                  </Group>
                ))}
              </Stack>
              <Divider my="md" />
              <Group justify="space-between">
                <Text fw={600}>Итого</Text>
                <Text fw={700}>{cart ? formatCurrency(cart.total, cart.currency) : formatCurrency(0, 'USD')}</Text>
              </Group>
            </Card>

            {order && payment && (
              <Card radius="xl" p="lg" withBorder style={{ background: 'rgba(255,255,255,0.9)' }}>
                <Stack gap="sm">
                  <Text fw={600}>Платежная сессия</Text>
                  <Text size="sm" c="dimmed">Заказ #{order.id}</Text>
                  <Text size="sm">Статус: {formatPaymentStatus(paymentStatus)}</Text>
                  <Button component="a" href={payment.redirectUrl} target="_blank">
                    Открыть форму банка
                  </Button>
                </Stack>
              </Card>
            )}
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
};
