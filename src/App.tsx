import { AppShell, Badge, Box, Button, Container, Group, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconShoppingCart } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api/client';
import type { Cart, NotificationEvent } from './api/types';
import { NotificationCenter } from './components/NotificationCenter';
import { useSse } from './hooks/useSse';
import { getUserId } from './store/session';
import { formatEventMessage, formatEventType } from './i18n';
import { ShopPage } from './pages/ShopPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { AdminPage } from './pages/AdminPage';

const navLinkStyle = ({ isActive }: { isActive: boolean }) => ({
  padding: '8px 14px',
  borderRadius: 999,
  fontWeight: 600,
  background: isActive ? 'rgba(42, 131, 123, 0.15)' : 'transparent'
});

export default function App() {
  const userId = useMemo(() => getUserId(), []);
  const queryClient = useQueryClient();
  const [events, setEvents] = useState<NotificationEvent[]>([]);

  const cartQuery = useQuery({
    queryKey: ['cart', userId],
    queryFn: () => api.getCart(userId)
  });

  useSse<NotificationEvent>(
    api.notificationStream(userId),
    (event) => {
      setEvents((prev) => [event, ...prev].slice(0, 30));
      const title = formatEventType(event.type);
      const message = formatEventMessage(event);
      notifications.show({
        title,
        message,
        color: event.type.includes('FAILED') ? 'red' : 'ocean'
      });
      if (event.type.includes('ORDER') || event.type.includes('PAYMENT')) {
        queryClient.invalidateQueries({ queryKey: ['orders', userId] });
      }
    },
    ['ORDER_CREATED', 'ORDER_STATUS', 'PAYMENT_PAID', 'PAYMENT_FAILED', 'PAYMENT_PROCESSING']
  );

  useSse<Cart>(
    api.cartStream(userId),
    (cart) => {
      queryClient.setQueryData(['cart', userId], cart);
    },
    ['CART_SNAPSHOT', 'CART_UPDATED']
  );

  const cartCount = cartQuery.data?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <AppShell header={{ height: 86 }} padding="lg">
      <AppShell.Header>
        <Box
          style={{
            background: 'linear-gradient(120deg, rgba(255,255,255,0.9), rgba(246,239,230,0.6))',
            borderBottom: '1px solid rgba(33, 51, 54, 0.08)'
          }}
        >
          <Container size="xl" h="100%">
            <Group h={86} justify="space-between" align="center">
              <Stack gap={0}>
                <Title order={3}>Atlas Реактивный магазин</Title>
                <Text size="sm" c="dimmed">Живая торговля на реактивных потоках</Text>
              </Stack>
              <Group gap="sm">
                <Group gap={4} visibleFrom="sm">
                  <NavLink to="/" end style={navLinkStyle}>Магазин</NavLink>
                  <NavLink to="/orders" style={navLinkStyle}>Заказы</NavLink>
                  <NavLink to="/admin" style={navLinkStyle}>Админ</NavLink>
                </Group>
                <Button
                  component={NavLink}
                  to="/cart"
                  variant="light"
                  leftSection={<IconShoppingCart size={18} />}
                >
                  Корзина
                  {cartCount > 0 && (
                    <Badge ml="sm" variant="filled" color="sunset">{cartCount}</Badge>
                  )}
                </Button>
                <NotificationCenter events={events} />
              </Group>
            </Group>
          </Container>
        </Box>
      </AppShell.Header>
      <AppShell.Main>
        <Routes>
          <Route path="/" element={<ShopPage userId={userId} />} />
          <Route path="/cart" element={<CartPage userId={userId} />} />
          <Route path="/checkout" element={<CheckoutPage userId={userId} events={events} />} />
          <Route path="/orders" element={<OrdersPage userId={userId} events={events} />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  );
}
