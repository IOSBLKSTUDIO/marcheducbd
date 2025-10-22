'use client';

import { useState, useEffect } from 'react';
import {
  SimpleGrid,
  Card,
  Text,
  Title,
  Stack,
  Group,
  RingProgress,
  Loader,
  Center,
  ThemeIcon,
  Badge,
  Table,
  Progress,
  Alert,
  Anchor,
} from '@mantine/core';
import {
  IconPackage,
  IconShoppingCart,
  IconCurrencyEuro,
  IconUsers,
  IconTrendingUp,
  IconTrendingDown,
  IconAlertTriangle,
  IconClock,
  IconCheck,
  IconX,
} from '@tabler/icons-react';
import { useProducts } from '@/lib/hooks/useProducts';
import { useOrders } from '@/lib/hooks/useOrders';
import { getSalesStats, getOrderStatusBreakdown, getLowStockProducts } from '@/lib/services/analytics.service';
import Link from 'next/link';

export default function AdminDashboard() {
  const { products, loading: productsLoading } = useProducts();
  const { orders, loading: ordersLoading } = useOrders();
  const [salesStats, setSalesStats] = useState<any>(null);
  const [orderStatus, setOrderStatus] = useState<any>(null);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [stats, status, stock] = await Promise.all([
          getSalesStats(),
          getOrderStatusBreakdown(),
          getLowStockProducts(5),
        ]);
        setSalesStats(stats);
        setOrderStatus(status);
        setLowStock(stock);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!productsLoading && !ordersLoading) {
      loadData();
    }
  }, [productsLoading, ordersLoading]);

  // Dernières commandes
  const recentOrders = orders
    .sort((a, b) => {
      const dateA = a.createdAt instanceof Date ? a.createdAt : a.createdAt.toDate();
      const dateB = b.createdAt instanceof Date ? b.createdAt : b.createdAt.toDate();
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 5);

  // Alertes
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  if (productsLoading || ordersLoading || loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  const statusColors = {
    pending: 'yellow',
    processing: 'blue',
    shipped: 'cyan',
    delivered: 'green',
    cancelled: 'red',
  };

  const statusLabels = {
    pending: 'En attente',
    processing: 'En traitement',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };

  return (
    <Stack gap="xl">
      {/* En-tête */}
      <div>
        <Title order={1}>Tableau de bord</Title>
        <Text c="dimmed" size="lg" mt="xs">
          Vue d'ensemble de votre boutique CBD
        </Text>
      </div>

      {/* Alertes */}
      {(pendingOrders > 0 || outOfStock > 0 || lowStock.length > 0) && (
        <Stack gap="xs">
          {pendingOrders > 0 && (
            <Alert
              icon={<IconClock size={16} />}
              title="Commandes en attente"
              color="orange"
            >
              <Group justify="space-between">
                <Text size="sm">
                  Vous avez {pendingOrders} commande(s) en attente de traitement
                </Text>
                <Anchor component={Link} href="/admin/commandes" size="sm">
                  Voir les commandes
                </Anchor>
              </Group>
            </Alert>
          )}

          {outOfStock > 0 && (
            <Alert
              icon={<IconAlertTriangle size={16} />}
              title="Produits en rupture"
              color="red"
            >
              <Group justify="space-between">
                <Text size="sm">
                  {outOfStock} produit(s) en rupture de stock
                </Text>
                <Anchor component={Link} href="/admin/produits" size="sm">
                  Gérer les produits
                </Anchor>
              </Group>
            </Alert>
          )}
        </Stack>
      )}

      {/* Cartes principales */}
      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
        <Card padding="lg" radius="md" withBorder>
          <Stack gap="sm">
            <Group justify="space-between">
              <ThemeIcon size="lg" variant="light" color="green" radius="md">
                <IconCurrencyEuro size={24} />
              </ThemeIcon>
            </Group>
            <div>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Chiffre d'affaires
              </Text>
              <Text size="xl" fw={700} mt="xs">
                {salesStats?.totalRevenue?.toFixed(2) || '0.00'} €
              </Text>
              <Text size="xs" c="dimmed" mt={4}>
                Total des ventes
              </Text>
            </div>
          </Stack>
        </Card>

        <Card padding="lg" radius="md" withBorder>
          <Stack gap="sm">
            <Group justify="space-between">
              <ThemeIcon size="lg" variant="light" color="blue" radius="md">
                <IconShoppingCart size={24} />
              </ThemeIcon>
            </Group>
            <div>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Commandes
              </Text>
              <Text size="xl" fw={700} mt="xs">
                {salesStats?.totalOrders || 0}
              </Text>
              <Text size="xs" c="dimmed" mt={4}>
                {pendingOrders} en attente
              </Text>
            </div>
          </Stack>
        </Card>

        <Card padding="lg" radius="md" withBorder>
          <Stack gap="sm">
            <Group justify="space-between">
              <ThemeIcon size="lg" variant="light" color="violet" radius="md">
                <IconPackage size={24} />
              </ThemeIcon>
            </Group>
            <div>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Panier moyen
              </Text>
              <Text size="xl" fw={700} mt="xs">
                {salesStats?.averageOrderValue?.toFixed(2) || '0.00'} €
              </Text>
              <Text size="xs" c="dimmed" mt={4}>
                Par commande
              </Text>
            </div>
          </Stack>
        </Card>

        <Card padding="lg" radius="md" withBorder>
          <Stack gap="sm">
            <Group justify="space-between">
              <ThemeIcon size="lg" variant="light" color="orange" radius="md">
                <IconUsers size={24} />
              </ThemeIcon>
            </Group>
            <div>
              <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                Produits
              </Text>
              <Text size="xl" fw={700} mt="xs">
                {products.length}
              </Text>
              <Text size="xs" c="dimmed" mt={4}>
                {products.filter((p) => p.stock > 0).length} en stock
              </Text>
            </div>
          </Stack>
        </Card>
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        {/* Dernières commandes */}
        <Card padding="lg" radius="md" withBorder>
          <Stack gap="md">
            <Group justify="space-between">
              <Title order={3}>Dernières commandes</Title>
              <Anchor component={Link} href="/admin/commandes" size="sm">
                Voir tout
              </Anchor>
            </Group>

            {recentOrders.length === 0 ? (
              <Text c="dimmed" ta="center" py="md">
                Aucune commande pour le moment
              </Text>
            ) : (
              <Table>
                <Table.Tbody>
                  {recentOrders.map((order) => (
                    <Table.Tr key={order.id}>
                      <Table.Td>
                        <div>
                          <Text fw={500} size="sm">
                            {order.customerName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {order.items.length} article(s)
                          </Text>
                        </div>
                      </Table.Td>
                      <Table.Td>
                        <Badge
                          color={statusColors[order.status]}
                          variant="light"
                          size="sm"
                        >
                          {statusLabels[order.status]}
                        </Badge>
                      </Table.Td>
                      <Table.Td ta="right">
                        <Text fw={600} c="green" size="sm">
                          {order.total.toFixed(2)} €
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Stack>
        </Card>

        {/* Statut des commandes */}
        <Card padding="lg" radius="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Statut des commandes</Title>

            {orderStatus && (
              <>
                <Group justify="center" my="md">
                  <RingProgress
                    size={180}
                    thickness={16}
                    sections={[
                      {
                        value:
                          (orderStatus.delivered /
                            (orderStatus.pending +
                              orderStatus.processing +
                              orderStatus.shipped +
                              orderStatus.delivered +
                              orderStatus.cancelled)) *
                          100,
                        color: 'green',
                      },
                      {
                        value:
                          (orderStatus.shipped /
                            (orderStatus.pending +
                              orderStatus.processing +
                              orderStatus.shipped +
                              orderStatus.delivered +
                              orderStatus.cancelled)) *
                          100,
                        color: 'cyan',
                      },
                      {
                        value:
                          (orderStatus.processing /
                            (orderStatus.pending +
                              orderStatus.processing +
                              orderStatus.shipped +
                              orderStatus.delivered +
                              orderStatus.cancelled)) *
                          100,
                        color: 'blue',
                      },
                      {
                        value:
                          (orderStatus.pending /
                            (orderStatus.pending +
                              orderStatus.processing +
                              orderStatus.shipped +
                              orderStatus.delivered +
                              orderStatus.cancelled)) *
                          100,
                        color: 'orange',
                      },
                    ]}
                    label={
                      <div style={{ textAlign: 'center' }}>
                        <Text size="xl" fw={700}>
                          {orders.length}
                        </Text>
                        <Text size="xs" c="dimmed">
                          Total
                        </Text>
                      </div>
                    }
                  />
                </Group>

                <Stack gap="xs">
                  {orderStatus.pending > 0 && (
                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-orange-6)',
                          }}
                        />
                        <Text size="sm">En attente</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.pending}
                      </Text>
                    </Group>
                  )}

                  {orderStatus.processing > 0 && (
                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-blue-6)',
                          }}
                        />
                        <Text size="sm">En traitement</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.processing}
                      </Text>
                    </Group>
                  )}

                  {orderStatus.shipped > 0 && (
                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-cyan-6)',
                          }}
                        />
                        <Text size="sm">Expédiées</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.shipped}
                      </Text>
                    </Group>
                  )}

                  {orderStatus.delivered > 0 && (
                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-green-6)',
                          }}
                        />
                        <Text size="sm">Livrées</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.delivered}
                      </Text>
                    </Group>
                  )}
                </Stack>
              </>
            )}
          </Stack>
        </Card>
      </SimpleGrid>

      {/* Produits en stock faible */}
      {lowStock.length > 0 && (
        <Card padding="lg" radius="md" withBorder>
          <Stack gap="md">
            <Group justify="space-between">
              <Title order={3}>Stock faible</Title>
              <Anchor component={Link} href="/admin/produits" size="sm">
                Gérer les stocks
              </Anchor>
            </Group>

            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Produit</Table.Th>
                  <Table.Th>Stock</Table.Th>
                  <Table.Th>Statut</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {lowStock.map((product) => (
                  <Table.Tr key={product.id}>
                    <Table.Td>
                      <Text size="sm">{product.name}</Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={product.stock === 0 ? 'red' : 'orange'}
                        variant="filled"
                      >
                        {product.stock}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {product.stock === 0 ? (
                        <Group gap="xs">
                          <IconX size={16} color="red" />
                          <Text size="sm" c="red">
                            Rupture
                          </Text>
                        </Group>
                      ) : (
                        <Group gap="xs">
                          <IconAlertTriangle size={16} color="orange" />
                          <Text size="sm" c="orange">
                            Faible
                          </Text>
                        </Group>
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Card>
      )}

      {/* Produits populaires */}
      <Card padding="lg" radius="md" withBorder>
        <Stack gap="md">
          <Title order={3}>Produits en vedette</Title>

          {products.filter((p) => p.featured).length === 0 ? (
            <Text c="dimmed" ta="center" py="md">
              Aucun produit en vedette
            </Text>
          ) : (
            <Table>
              <Table.Tbody>
                {products
                  .filter((p) => p.featured)
                  .slice(0, 5)
                  .map((product) => (
                    <Table.Tr key={product.id}>
                      <Table.Td>
                        <div>
                          <Text fw={500} size="sm">
                            {product.name}
                          </Text>
                          <Text size="xs" c="dimmed" tt="capitalize">
                            {product.category}
                          </Text>
                        </div>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <IconPackage size={16} />
                          <Text size="sm">{product.stock}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td ta="right">
                        <Text fw={600} c="green" size="sm">
                          {product.price.toFixed(2)} €
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
              </Table.Tbody>
            </Table>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
