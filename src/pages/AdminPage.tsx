import {
  Badge,
  Card,
  Container,
  Grid,
  Group,
  Select,
  Stack,
  Text,
  TextInput,
  Title
} from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import type { AdminMetrics, Payment } from '../api/types';
import { useSse } from '../hooks/useSse';
import { formatCurrency, formatPaymentStatus } from '../i18n';

export const AdminPage = () => {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState('');
  const [transactions, setTransactions] = useState<Payment[]>([]);

  useSse<AdminMetrics>(api.adminMetricsStream(), (event) => setMetrics(event), ['METRICS']);

  const transactionsStreamUrl = useMemo(
    () => api.adminTransactionsStream({
      status: statusFilter ?? undefined,
      orderId: orderFilter || undefined
    }),
    [statusFilter, orderFilter]
  );

  useEffect(() => {
    setTransactions([]);
  }, [statusFilter, orderFilter]);

  useSse<Payment[]>(
    transactionsStreamUrl,
    (payload) => setTransactions(payload),
    ['TRANSACTIONS']
  );

  const metricsCards = useMemo(() => (
    [
      { label: 'Заказов в минуту', value: metrics?.ordersPerMinute ?? 0 },
      { label: 'Успешные платежи', value: metrics?.paymentsSuccess ?? 0 },
      { label: 'Ошибки платежей', value: metrics?.paymentsFailed ?? 0 },
      { label: 'Доля успеха', value: metrics ? `${(metrics.successRate * 100).toFixed(1)}%` : '0%' }
    ]
  ), [metrics]);

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={2}>Админ-панель</Title>
        <Badge variant="light" color="ocean">SSE подключен</Badge>
      </Group>

      <Grid mb="xl">
        {metricsCards.map((card) => (
          <Grid.Col key={card.label} span={{ base: 12, sm: 6, md: 3 }}>
            <Card radius="xl" p="lg" withBorder>
              <Text size="sm" c="dimmed">{card.label}</Text>
              <Title order={3}>{card.value}</Title>
            </Card>
          </Grid.Col>
        ))}
      </Grid>

      <Card radius="xl" p="lg" withBorder>
        <Group justify="space-between" mb="md">
          <Title order={3}>Транзакции</Title>
          <Group>
            <TextInput
              placeholder="ID заказа"
              value={orderFilter}
              onChange={(event) => setOrderFilter(event.currentTarget.value)}
            />
            <Select
              placeholder="Статус"
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'PAID', label: 'Оплачен' },
                { value: 'FAILED', label: 'Ошибка' },
                { value: 'PROCESSING', label: 'В обработке' }
              ]}
              clearable
            />
          </Group>
        </Group>
        <Stack gap="sm">
          {transactions.map((payment) => (
            <Card key={payment.id} radius="lg" p="md" withBorder>
              <Group justify="space-between">
                <Stack gap={4}>
                  <Text fw={600}>Платеж #{payment.id.slice(0, 8)}</Text>
                  <Text size="sm" c="dimmed">Заказ: {payment.orderId.slice(0, 8)}</Text>
                </Stack>
                <Badge color={payment.status === 'PAID' ? 'green' : payment.status === 'FAILED' ? 'red' : 'yellow'}>
                  {formatPaymentStatus(payment.status)}
                </Badge>
              </Group>
              <Group justify="space-between" mt="sm">
                <Text size="sm">{formatCurrency(payment.amount, payment.currency)}</Text>
                <Text size="sm" c="dimmed">{new Date(payment.createdAt).toLocaleString('ru-RU')}</Text>
              </Group>
            </Card>
          ))}
          {!transactions.length && <Text c="dimmed">Транзакций пока нет.</Text>}
        </Stack>
      </Card>
    </Container>
  );
};
