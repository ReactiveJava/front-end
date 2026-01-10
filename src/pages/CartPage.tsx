import {
  ActionIcon,
  Button,
  Card,
  Container,
  Divider,
  Group,
  Image,
  NumberInput,
  Stack,
  Text,
  Title
} from '@mantine/core';
import { IconArrowRight, IconTrash } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Cart } from '../api/types';
import { useSse } from '../hooks/useSse';
import { formatCurrency } from '../i18n';

export const CartPage = ({ userId }: { userId: string }) => {
  const queryClient = useQueryClient();
  const cartQuery = useQuery({
    queryKey: ['cart', userId],
    queryFn: () => api.getCart(userId)
  });

  useSse<Cart>(
    api.cartStream(userId),
    (cart) => {
      queryClient.setQueryData(['cart', userId], cart);
    },
    ['CART_SNAPSHOT', 'CART_UPDATED']
  );

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      api.updateCartItem(userId, productId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart', userId] })
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => api.removeCartItem(userId, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart', userId] })
  });

  const cart = cartQuery.data;

  return (
    <Container size="lg" py="xl">
      <Group justify="space-between" mb="xl">
        <Title order={2}>Корзина</Title>
        <Button
          component={Link}
          to="/checkout"
          rightSection={<IconArrowRight size={18} />}
          disabled={!cart || cart.items.length === 0}
        >
          Оформить
        </Button>
      </Group>

      {cart && cart.items.length === 0 ? (
        <Text c="dimmed">Корзина пуста. Добавьте что-нибудь.</Text>
      ) : (
        <Stack gap="lg">
          {cart?.items.map((item) => (
            <Card key={item.productId} radius="xl" p="lg" withBorder>
              <Group align="center" justify="space-between" wrap="nowrap">
                <Group wrap="nowrap" align="center">
                  <Image src={item.imageUrl} alt={item.name} w={90} h={90} radius="md" />
                  <Stack gap={4}>
                    <Text fw={600}>{item.name}</Text>
                    <Text size="sm" c="dimmed">{formatCurrency(item.price, item.currency)}</Text>
                  </Stack>
                </Group>
                <Group>
                  <NumberInput
                    min={0}
                    max={99}
                    value={item.quantity}
                    onChange={(value) => {
                      const qty = Number(value) || 0;
                      updateMutation.mutate({ productId: item.productId, quantity: qty });
                    }}
                    w={90}
                  />
                  <ActionIcon
                    variant="light"
                    color="red"
                    onClick={() => removeMutation.mutate(item.productId)}
                  >
                    <IconTrash size={18} />
                  </ActionIcon>
                </Group>
              </Group>
            </Card>
          ))}
          <Divider />
          <Card radius="xl" p="lg" withBorder>
            <Group justify="space-between">
              <Text fw={600}>Итого</Text>
              <Text size="xl" fw={700}>
                {cart ? formatCurrency(cart.total, cart.currency) : formatCurrency(0, 'USD')}
              </Text>
            </Group>
          </Card>
        </Stack>
      )}
    </Container>
  );
};
