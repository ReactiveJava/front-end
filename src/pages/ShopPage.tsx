import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Grid,
  Group,
  Image,
  Paper,
  Select,
  SimpleGrid,
  Slider,
  Stack,
  Text,
  TextInput,
  Title
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconBolt, IconSearch, IconSparkles } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Product, ProductEvent } from '../api/types';
import { useSse } from '../hooks/useSse';
import { formatCurrency } from '../i18n';

const MotionBox = motion(Box);

const formatRangeValue = (value: number) => new Intl.NumberFormat('ru-RU').format(value);
const categoryLabels: Record<string, string> = {
  Lighting: 'Освещение',
  Furniture: 'Мебель',
  Audio: 'Аудио',
  Accessories: 'Аксессуары',
  Kitchen: 'Кухня',
  Home: 'Дом'
};

export const ShopPage = ({ userId }: { userId: string }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300]);
  const [debouncedSearch] = useDebouncedValue(search, 350);
  const queryClient = useQueryClient();

  const productsQuery = useInfiniteQuery({
    queryKey: ['products', debouncedSearch, category, priceRange],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      api.listProducts({
        query: debouncedSearch,
        category: category ?? undefined,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        page: pageParam,
        size: 12
      }),
    getNextPageParam: (lastPage, pages) => (lastPage.length < 12 ? undefined : pages.length)
  });

  const products = productsQuery.data?.pages.flat() ?? [];
  const categories = useMemo(() => {
    const set = new Set(products.map((product) => product.category));
    return Array.from(set).map((value) => ({ value, label: categoryLabels[value] ?? value }));
  }, [products]);

  const addToCartMutation = useMutation({
    mutationFn: (product: Product) => api.addCartItem(userId, product.id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', userId] });
      notifications.show({
        title: 'Корзина обновлена',
        message: 'Товар добавлен в корзину',
        color: 'ocean'
      });
    }
  });

  useSse<ProductEvent>(
    api.productStream(),
    () => queryClient.invalidateQueries({ queryKey: ['products'] }),
    ['PRODUCT_CREATED', 'PRODUCT_UPDATED', 'PRODUCT_DELETED']
  );

  return (
    <Box>
      <Box
        style={{
          padding: '60px 0 30px',
          background: 'linear-gradient(120deg, rgba(82,200,178,0.12), rgba(255,255,255,0))'
        }}
      >
        <Container size="xl">
          <Grid align="center">
            <Grid.Col span={{ base: 12, md: 7 }}>
              <MotionBox
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Badge color="sunset" variant="light" leftSection={<IconSparkles size={14} />}>
                  Реактивная витрина в реальном времени
                </Badge>
                <Title mt="md" order={1} style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)' }}>
                  Подборка вещей для спокойного и быстрого оформления заказа
                </Title>
                <Text mt="md" c="dimmed" size="lg">
                  Изучайте каталог с обновлениями цен и остатков в реальном времени. Все действия
                  проходят через реактивные сервисы, чтобы опыт оставался плавным.
                </Text>
                <Group mt="xl">
                  <Button size="lg" leftSection={<IconBolt size={18} />}>Начать покупки</Button>
                  <Button component={Link} to="/admin" variant="outline" size="lg">Посмотреть метрики</Button>
                </Group>
              </MotionBox>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <MotionBox
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Paper
                  shadow="md"
                  p="xl"
                  radius="xl"
                  style={{
                    background: 'linear-gradient(140deg, #ffffff 0%, #fef5ec 100%)',
                    border: '1px solid rgba(33, 51, 54, 0.08)'
                  }}
                >
                    <Stack gap="md">
                      <Group justify="space-between">
                      <Text fw={600}>Сегодня в движении</Text>
                      <Badge color="ocean" variant="filled">Онлайн</Badge>
                    </Group>
                    <Stack gap={6}>
                      <Text size="sm" c="dimmed">Активные сессии</Text>
                      <Title order={2}>{new Intl.NumberFormat('ru-RU').format(5124)}</Title>
                    </Stack>
                    <Stack gap={6}>
                      <Text size="sm" c="dimmed">Заказы в минуту</Text>
                      <Title order={2}>128</Title>
                    </Stack>
                    <Text size="sm" c="dimmed">
                      Благодаря реактивным потокам магазин остается отзывчивым при любой нагрузке.
                    </Text>
                  </Stack>
                </Paper>
              </MotionBox>
            </Grid.Col>
          </Grid>
        </Container>
      </Box>

      <Container size="xl" py="xl">
        <Grid>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <Paper p="lg" radius="lg" style={{ background: 'rgba(255,255,255,0.8)' }}>
              <Stack gap="md">
                <TextInput
                  label="Поиск"
                  placeholder="Умная лампа, кресло..."
                  leftSection={<IconSearch size={16} />}
                  value={search}
                  onChange={(event) => setSearch(event.currentTarget.value)}
                />
                <Select
                  label="Категория"
                  placeholder="Все категории"
                  data={categories}
                  value={category}
                  onChange={setCategory}
                  clearable
                />
                <Stack gap={6}>
                  <Group justify="space-between">
                    <Text size="sm" fw={600}>Диапазон цены</Text>
                    <Text size="sm" c="dimmed">
                      {formatRangeValue(priceRange[0])}–{formatRangeValue(priceRange[1])} $
                    </Text>
                  </Group>
                  <Slider
                    min={0}
                    max={300}
                    step={10}
                    value={priceRange}
                    onChange={setPriceRange}
                    range
                  />
                </Stack>
              </Stack>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 9 }}>
            <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
              {products.map((product) => (
                <Card key={product.id} radius="xl" p="lg" withBorder>
                  <Card.Section>
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      height={180}
                      fit="cover"
                    />
                  </Card.Section>
                  <Stack mt="md" gap="xs">
                    <Group justify="space-between">
                      <Text fw={600}>{product.name}</Text>
                      <Badge variant="light" color="ocean">{categoryLabels[product.category] ?? product.category}</Badge>
                    </Group>
                    <Text size="sm" c="dimmed">{product.description}</Text>
                    <Group justify="space-between" align="center">
                      <Title order={4}>{formatCurrency(product.price, product.currency)}</Title>
                      <Text size="xs" c="dimmed">В наличии: {product.stock}</Text>
                    </Group>
                    <Button
                      fullWidth
                      variant="filled"
                      onClick={() => addToCartMutation.mutate(product)}
                      loading={addToCartMutation.isPending}
                    >
                      В корзину
                    </Button>
                  </Stack>
                </Card>
              ))}
            </SimpleGrid>
            <Group justify="center" mt="xl">
              <Button
                variant="outline"
                onClick={() => productsQuery.fetchNextPage()}
                disabled={!productsQuery.hasNextPage}
                loading={productsQuery.isFetchingNextPage}
              >
                Загрузить еще
              </Button>
            </Group>
          </Grid.Col>
        </Grid>
      </Container>
    </Box>
  );
};
