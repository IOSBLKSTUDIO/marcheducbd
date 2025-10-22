'use client';

import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Group,
  Card,
  NumberInput,
  ActionIcon,
  Divider,
  Grid,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { IconTrash, IconShoppingCart, IconArrowRight } from '@tabler/icons-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCart } from '@/lib/CartContext';

export default function PanierPage() {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={80}>
            <Stack align="center" gap="xl">
              <IconShoppingCart
                size={120}
                stroke={1}
                color="var(--mantine-color-gray-4)"
              />
              <Title order={2}>Votre panier est vide</Title>
              <Text c="dimmed" size="lg">
                Découvrez nos produits CBD de qualité
              </Text>
              <LoadingButton
                component={Link}
                href="/produits"
                size="lg"
                rightSection={<IconArrowRight size={20} />}
              >
                Découvrir nos produits
              </LoadingButton>
            </Stack>
          </Container>
          <Footer />
        </AppShell.Main>
      </AppShell>
    );
  }

  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Container size="xl" py={60}>
          <Stack gap="xl">
            <Group justify="space-between" align="center">
              <Title order={1}>Mon panier</Title>
              <LoadingButton variant="subtle" color="red" onClick={clearCart}>
                Vider le panier
              </LoadingButton>
            </Group>

            <Grid gutter="xl">
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Stack gap="md">
                  {items.map((item) => (
                    <Card key={item.product.id} padding="lg" withBorder>
                      <Group align="flex-start" wrap="nowrap">
                        <div
                          style={{
                            width: 120,
                            height: 120,
                            background: 'var(--gradient-soft)',
                            borderRadius: 'var(--mantine-radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Text c="dimmed" ta="center" px="xs" size="sm">
                            {item.product.name}
                          </Text>
                        </div>

                        <Stack gap="sm" style={{ flex: 1 }}>
                          <Group justify="space-between" align="flex-start">
                            <div>
                              <Text fw={600} size="lg">
                                {item.product.name}
                              </Text>
                              <Text size="sm" c="dimmed" lineClamp={2} mt="xs">
                                {item.product.description}
                              </Text>
                            </div>
                            <ActionIcon
                              color="red"
                              variant="subtle"
                              onClick={() => removeFromCart(item.product.id)}
                            >
                              <IconTrash size={20} />
                            </ActionIcon>
                          </Group>

                          <Group justify="space-between" align="center">
                            <Group gap="md">
                              <div>
                                <Text size="xs" c="dimmed" mb={4}>
                                  Quantité
                                </Text>
                                <NumberInput
                                  value={item.quantity}
                                  onChange={(value) =>
                                    updateQuantity(
                                      item.product.id,
                                      Number(value)
                                    )
                                  }
                                  min={1}
                                  max={item.product.stock}
                                  style={{ width: 100 }}
                                />
                              </div>
                              <div>
                                <Text size="xs" c="dimmed" mb={4}>
                                  Prix unitaire
                                </Text>
                                <Text fw={600}>
                                  {item.product.price.toFixed(2)} €
                                </Text>
                              </div>
                            </Group>
                            <div>
                              <Text size="xs" c="dimmed" mb={4}>
                                Total
                              </Text>
                              <Text fw={700} size="xl" c="greenCBD">
                                {(item.product.price * item.quantity).toFixed(
                                  2
                                )}{' '}
                                €
                              </Text>
                            </div>
                          </Group>
                        </Stack>
                      </Group>
                    </Card>
                  ))}
                </Stack>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Card padding="lg" withBorder pos="sticky" top={80}>
                  <Stack gap="md">
                    <Title order={3}>Récapitulatif</Title>
                    <Divider />

                    <Group justify="space-between">
                      <Text>Sous-total</Text>
                      <Text fw={500}>{total.toFixed(2)} €</Text>
                    </Group>

                    <Group justify="space-between">
                      <Text>Livraison</Text>
                      <Text fw={500}>
                        {total >= 50 ? 'Gratuite' : '5.90 €'}
                      </Text>
                    </Group>

                    {total < 50 && (
                      <Text size="sm" c="dimmed">
                        Livraison gratuite dès 50€ d'achat (encore{' '}
                        {(50 - total).toFixed(2)} €)
                      </Text>
                    )}

                    <Divider />

                    <Group justify="space-between">
                      <Text fw={600} size="lg">
                        Total
                      </Text>
                      <Text fw={700} size="xl" c="greenCBD">
                        {(total + (total >= 50 ? 0 : 5.9)).toFixed(2)} €
                      </Text>
                    </Group>

                    <LoadingButton
                      component={Link}
                      href="/checkout"
                      size="lg"
                      fullWidth
                      rightSection={<IconArrowRight size={20} />}
                    >
                      Passer commande
                    </LoadingButton>

                    <LoadingButton
                      component={Link}
                      href="/produits"
                      variant="subtle"
                      fullWidth
                    >
                      Continuer mes achats
                    </LoadingButton>
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>
          </Stack>
        </Container>

        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
