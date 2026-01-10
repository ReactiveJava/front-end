import {
  Badge,
  Card,
  Container,
  Divider,
  Group,
  Stack,
  Text,
  Title
} from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { NotificationEvent, Order } from '../api/types';
import { formatCurrency, formatOrderStatus } from '../i18n';

const statusColor = (status: Order['status']) => {
  switch (status) {
    case 'PAID':
      return 'green';
    case 'FAILED':
      return 'red';
    case 'SHIPPED':
      return 'ocean';
    default:
      return 'yellow';
  }
};

export const OrdersPage = ({ userId, events }: { userId: string; events: NotificationEvent[] }) => {
  const ordersQuery = useQuery({
    queryKey: ['orders', userId],
    queryFn: () => api.getOrders(userId)
  });

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={2}>Мои заказы</Title>
        <Badge variant="light" color="ocean">Обновлений в реальном времени: {events.length}</Badge>
      </Group>
      <Stack gap="lg">
        {ordersQuery.data?.map((order) => (
          <Card key={order.id} radius="xl" p="lg" withBorder>
            <Group justify="space-between" align="center">
              <Stack gap={4}>
                <Text fw={600}>Заказ #{order.id.slice(0, 8)}</Text>
                <Text size="sm" c="dimmed">{new Date(order.createdAt).toLocaleString('ru-RU')}</Text>
              </Stack>
              <Badge color={statusColor(order.status)} variant="filled">
                {formatOrderStatus(order.status)}
              </Badge>
            </Group>
            <Divider my="md" />
            <Stack gap={6}>
              {order.items.map((item) => (
                <Group key={item.id} justify="space-between">
                  <Text size="sm">{item.name} x{item.quantity}</Text>
                  <Text size="sm">{formatCurrency(item.price * item.quantity, order.currency)}</Text>
                </Group>
              ))}
            </Stack>
            <Divider my="md" />
            <Group justify="space-between">
              <Text fw={600}>Итого</Text>
              <Text fw={700}>{formatCurrency(order.total, order.currency)}</Text>
            </Group>
          </Card>
        ))}
        {!ordersQuery.data?.length && <Text c="dimmed">Заказов пока нет.</Text>}
      </Stack>
    </Container>
  );
};
