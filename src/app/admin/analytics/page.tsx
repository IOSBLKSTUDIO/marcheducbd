'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Grid,
  Card,
  Group,
  RingProgress,
  Table,
  Badge,
  Select,
  Loader,
  Center,
  ThemeIcon,
  Progress,
  Alert,
} from '@mantine/core';
import {
  IconTrendingUp,
  IconTrendingDown,
  IconShoppingCart,
  IconCoin,
  IconUsers,
  IconPackage,
  IconAlertTriangle,
  IconArrowUp,
  IconArrowDown,
} from '@tabler/icons-react';
import { AdminLayout } from '@/components/AdminLayout';
import {
  getAnalyticsDashboard,
  type AnalyticsDashboard,
} from '@/lib/services/analytics.service';

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [dashboard, setDashboard] = useState<AnalyticsDashboard | null>(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await getAnalyticsDashboard(period);
      setDashboard(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [period]);

  if (loading || !dashboard) {
    return (
      <AdminLayout>
        <Center h={400}>
          <Loader size="lg" />
        </Center>
      </AdminLayout>
    );
  }

  const { sales, comparison, topProducts, topCategories, revenueByDay, customers, orderStatus, lowStockProducts } = dashboard;

  // Calculer le total des commandes par statut
  const totalOrders = Object.values(orderStatus).reduce((sum, count) => sum + count, 0);

  return (
    <AdminLayout>
      <Container size="xl" py="xl">
        <Stack gap="xl">
          {/* En-tête */}
          <Group justify="space-between">
            <div>
              <Title order={1}>Statistiques & Analytics</Title>
              <Text c="dimmed" size="sm">
                Vue d'ensemble de vos performances
              </Text>
            </div>
            <Select
              value={period}
              onChange={(value) => setPeriod(value as 'week' | 'month' | 'year')}
              data={[
                { value: 'week', label: '7 derniers jours' },
                { value: 'month', label: '30 derniers jours' },
                { value: 'year', label: 'Dernière année' },
              ]}
              w={200}
            />
          </Group>

          {/* Cartes principales */}
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder p="lg">
                <Group justify="space-between" mb="md">
                  <Text size="sm" c="dimmed" fw={500}>
                    Chiffre d'affaires
                  </Text>
                  <ThemeIcon size="lg" variant="light" color="green">
                    <IconCoin size={20} />
                  </ThemeIcon>
                </Group>
                <Text size="xl" fw={700}>
                  {sales.totalRevenue.toFixed(2)} €
                </Text>
                {comparison && (
                  <Group gap="xs" mt="md">
                    {comparison.growth.revenue >= 0 ? (
                      <IconArrowUp size={16} color="green" />
                    ) : (
                      <IconArrowDown size={16} color="red" />
                    )}
                    <Text
                      size="sm"
                      c={comparison.growth.revenue >= 0 ? 'green' : 'red'}
                      fw={500}
                    >
                      {Math.abs(comparison.growth.revenue).toFixed(1)}%
                    </Text>
                    <Text size="xs" c="dimmed">
                      vs période précédente
                    </Text>
                  </Group>
                )}
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder p="lg">
                <Group justify="space-between" mb="md">
                  <Text size="sm" c="dimmed" fw={500}>
                    Commandes
                  </Text>
                  <ThemeIcon size="lg" variant="light" color="blue">
                    <IconShoppingCart size={20} />
                  </ThemeIcon>
                </Group>
                <Text size="xl" fw={700}>
                  {sales.totalOrders}
                </Text>
                {comparison && (
                  <Group gap="xs" mt="md">
                    {comparison.growth.orders >= 0 ? (
                      <IconArrowUp size={16} color="green" />
                    ) : (
                      <IconArrowDown size={16} color="red" />
                    )}
                    <Text
                      size="sm"
                      c={comparison.growth.orders >= 0 ? 'green' : 'red'}
                      fw={500}
                    >
                      {Math.abs(comparison.growth.orders).toFixed(1)}%
                    </Text>
                    <Text size="xs" c="dimmed">
                      vs période précédente
                    </Text>
                  </Group>
                )}
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder p="lg">
                <Group justify="space-between" mb="md">
                  <Text size="sm" c="dimmed" fw={500}>
                    Panier moyen
                  </Text>
                  <ThemeIcon size="lg" variant="light" color="violet">
                    <IconPackage size={20} />
                  </ThemeIcon>
                </Group>
                <Text size="xl" fw={700}>
                  {sales.averageOrderValue.toFixed(2)} €
                </Text>
                {comparison && (
                  <Group gap="xs" mt="md">
                    {comparison.growth.averageOrder >= 0 ? (
                      <IconArrowUp size={16} color="green" />
                    ) : (
                      <IconArrowDown size={16} color="red" />
                    )}
                    <Text
                      size="sm"
                      c={comparison.growth.averageOrder >= 0 ? 'green' : 'red'}
                      fw={500}
                    >
                      {Math.abs(comparison.growth.averageOrder).toFixed(1)}%
                    </Text>
                    <Text size="xs" c="dimmed">
                      vs période précédente
                    </Text>
                  </Group>
                )}
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder p="lg">
                <Group justify="space-between" mb="md">
                  <Text size="sm" c="dimmed" fw={500}>
                    Clients
                  </Text>
                  <ThemeIcon size="lg" variant="light" color="orange">
                    <IconUsers size={20} />
                  </ThemeIcon>
                </Group>
                <Text size="xl" fw={700}>
                  {customers.totalCustomers}
                </Text>
                <Group gap="xs" mt="md">
                  <Badge variant="light" color="green">
                    {customers.newCustomers} nouveaux
                  </Badge>
                  <Badge variant="light" color="blue">
                    {customers.returningCustomers} récurrents
                  </Badge>
                </Group>
              </Card>
            </Grid.Col>
          </Grid>

          {/* Graphique Revenus par jour */}
          <Card withBorder p="lg">
            <Stack gap="md">
              <Group justify="space-between">
                <div>
                  <Text fw={600} size="lg">
                    Évolution du chiffre d'affaires
                  </Text>
                  <Text size="sm" c="dimmed">
                    CA quotidien sur la période
                  </Text>
                </div>
              </Group>

              <Stack gap="xs">
                {revenueByDay.map((day) => (
                  <div key={day.date}>
                    <Group justify="space-between" mb={4}>
                      <Text size="sm">
                        {new Date(day.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Text>
                      <Group gap="md">
                        <Text size="sm" c="dimmed">
                          {day.orders} cmd
                        </Text>
                        <Text size="sm" fw={500}>
                          {day.revenue.toFixed(2)} €
                        </Text>
                      </Group>
                    </Group>
                    <Progress
                      value={(day.revenue / Math.max(...revenueByDay.map((d) => d.revenue))) * 100}
                      size="sm"
                      color="green"
                    />
                  </div>
                ))}
              </Stack>
            </Stack>
          </Card>

          <Grid>
            {/* Top Produits */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder p="lg">
                <Stack gap="md">
                  <div>
                    <Text fw={600} size="lg">
                      Top Produits
                    </Text>
                    <Text size="sm" c="dimmed">
                      Meilleurs produits par CA
                    </Text>
                  </div>

                  <Table>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Produit</Table.Th>
                        <Table.Th>Qté</Table.Th>
                        <Table.Th>CA</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {topProducts.map((product, index) => (
                        <Table.Tr key={product.id}>
                          <Table.Td>
                            <Group gap="xs">
                              <Badge size="sm" variant="light">
                                #{index + 1}
                              </Badge>
                              <Text size="sm" lineClamp={1}>
                                {product.name}
                              </Text>
                            </Group>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">{product.quantity}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {product.revenue.toFixed(2)} €
                            </Text>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Stack>
              </Card>
            </Grid.Col>

            {/* Top Catégories */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder p="lg">
                <Stack gap="md">
                  <div>
                    <Text fw={600} size="lg">
                      Top Catégories
                    </Text>
                    <Text size="sm" c="dimmed">
                      Meilleures catégories par CA
                    </Text>
                  </div>

                  <Table>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Catégorie</Table.Th>
                        <Table.Th>Qté</Table.Th>
                        <Table.Th>CA</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {topCategories.map((cat, index) => (
                        <Table.Tr key={cat.category}>
                          <Table.Td>
                            <Group gap="xs">
                              <Badge size="sm" variant="light" color="blue">
                                #{index + 1}
                              </Badge>
                              <Text size="sm" tt="capitalize">
                                {cat.category}
                              </Text>
                            </Group>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">{cat.quantity}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {cat.revenue.toFixed(2)} €
                            </Text>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>

          <Grid>
            {/* Statut des commandes */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder p="lg">
                <Stack gap="md">
                  <div>
                    <Text fw={600} size="lg">
                      Statut des commandes
                    </Text>
                    <Text size="sm" c="dimmed">
                      Répartition actuelle
                    </Text>
                  </div>

                  <Group justify="center" my="xl">
                    <RingProgress
                      size={200}
                      thickness={20}
                      sections={[
                        {
                          value: (orderStatus.delivered / totalOrders) * 100,
                          color: 'green',
                          tooltip: `Livrées: ${orderStatus.delivered}`,
                        },
                        {
                          value: (orderStatus.shipped / totalOrders) * 100,
                          color: 'blue',
                          tooltip: `Expédiées: ${orderStatus.shipped}`,
                        },
                        {
                          value: (orderStatus.processing / totalOrders) * 100,
                          color: 'orange',
                          tooltip: `En traitement: ${orderStatus.processing}`,
                        },
                        {
                          value: (orderStatus.pending / totalOrders) * 100,
                          color: 'yellow',
                          tooltip: `En attente: ${orderStatus.pending}`,
                        },
                        {
                          value: (orderStatus.cancelled / totalOrders) * 100,
                          color: 'red',
                          tooltip: `Annulées: ${orderStatus.cancelled}`,
                        },
                      ]}
                      label={
                        <div style={{ textAlign: 'center' }}>
                          <Text size="xl" fw={700}>
                            {totalOrders}
                          </Text>
                          <Text size="xs" c="dimmed">
                            Total
                          </Text>
                        </div>
                      }
                    />
                  </Group>

                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 12,
                            height: 12,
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

                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-blue-6)',
                          }}
                        />
                        <Text size="sm">Expédiées</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.shipped}
                      </Text>
                    </Group>

                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-orange-6)',
                          }}
                        />
                        <Text size="sm">En traitement</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.processing}
                      </Text>
                    </Group>

                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-yellow-6)',
                          }}
                        />
                        <Text size="sm">En attente</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.pending}
                      </Text>
                    </Group>

                    <Group justify="space-between">
                      <Group gap="xs">
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: 'var(--mantine-color-red-6)',
                          }}
                        />
                        <Text size="sm">Annulées</Text>
                      </Group>
                      <Text size="sm" fw={500}>
                        {orderStatus.cancelled}
                      </Text>
                    </Group>
                  </Stack>
                </Stack>
              </Card>
            </Grid.Col>

            {/* Produits en rupture */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Card withBorder p="lg">
                <Stack gap="md">
                  <div>
                    <Text fw={600} size="lg">
                      Stock faible
                    </Text>
                    <Text size="sm" c="dimmed">
                      Produits à réapprovisionner
                    </Text>
                  </div>

                  {lowStockProducts.length === 0 ? (
                    <Alert color="green" icon={<IconPackage size={16} />}>
                      Tous les produits sont bien approvisionnés
                    </Alert>
                  ) : (
                    <Table>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>Produit</Table.Th>
                          <Table.Th>Stock</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {lowStockProducts.map((product) => (
                          <Table.Tr key={product.id}>
                            <Table.Td>
                              <Group gap="xs">
                                <IconAlertTriangle size={16} color="orange" />
                                <Text size="sm" lineClamp={1}>
                                  {product.name}
                                </Text>
                              </Group>
                            </Table.Td>
                            <Table.Td>
                              <Badge
                                variant="filled"
                                color={product.stock === 0 ? 'red' : 'orange'}
                              >
                                {product.stock}
                              </Badge>
                            </Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  )}
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>
        </Stack>
      </Container>
    </AdminLayout>
  );
}
