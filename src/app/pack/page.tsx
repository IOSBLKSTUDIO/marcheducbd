'use client';

import { useState, useMemo, Suspense, memo } from 'react';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Group,
  Stack,
  Card,
  Badge,
  Image,
  Box,
  SimpleGrid,
  Divider,
  ActionIcon,
  Skeleton,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconArrowLeft,
  IconPlus,
  IconMinus,
  IconShoppingCart,
  IconSparkles,
  IconPackage,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useProducts } from '@/lib/hooks/useProducts';
import { useCart } from '@/lib/CartContext';
import { Product } from '@/types';

// Memoize product item to prevent unnecessary re-renders
const ProductItem = memo(({ product, onAdd }: { product: Product; onAdd: (p: Product) => void }) => {
  return (
    <Box
      className="glass-card hover-lift"
      p="md"
      style={{ cursor: 'pointer' }}
      onClick={() => onAdd(product)}
    >
      <Group wrap="nowrap">
        <Box
          style={{
            width: 60,
            height: 60,
            borderRadius: 8,
            overflow: 'hidden',
            flexShrink: 0,
            background: 'var(--gradient-soft)',
          }}
        >
          {product.image ? (
            <Image src={product.image} alt={product.name} fit="cover" h={60} />
          ) : (
            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <Text size="xs" c="dimmed">
                CBD
              </Text>
            </Box>
          )}
        </Box>

        <Stack gap={4} style={{ flex: 1 }}>
          <Text fw={600} size="sm">
            {product.name}
          </Text>
          <Group gap="xs">
            <Badge size="xs" variant="light" color="green">
              CBD {product.cbdContent}%
            </Badge>
            <Badge size="xs" variant="light" color="blue">
              {product.stock} en stock
            </Badge>
          </Group>
        </Stack>

        <div>
          <Text fw={700} c="greenCBD">
            {product.price.toFixed(2)} €
          </Text>
          <IconPlus size={20} color="#26b872" />
        </div>
      </Group>
    </Box>
  );
});

ProductItem.displayName = 'ProductItem';

function PackBuilderContent() {
  const { products } = useProducts();
  const { addToCart } = useCart();
  const [selectedProducts, setSelectedProducts] = useState<{ product: Product; quantity: number }[]>([]);

  const availableProducts = products.filter((p) => p.stock > 0);

  const totalPrice = useMemo(() => {
    return selectedProducts.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [selectedProducts]);

  const discount = useMemo(() => {
    const count = selectedProducts.reduce((sum, item) => sum + item.quantity, 0);
    if (count >= 5) return 0.2; // 20% off
    if (count >= 3) return 0.15; // 15% off
    if (count >= 2) return 0.1; // 10% off
    return 0;
  }, [selectedProducts]);

  const finalPrice = totalPrice * (1 - discount);

  const addProduct = (product: Product) => {
    const existing = selectedProducts.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        setSelectedProducts(
          selectedProducts.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          )
        );
      }
    } else {
      setSelectedProducts([...selectedProducts, { product, quantity: 1 }]);
    }
  };

  const removeProduct = (productId: string) => {
    const existing = selectedProducts.find((item) => item.product.id === productId);
    if (existing && existing.quantity > 1) {
      setSelectedProducts(
        selectedProducts.map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
      );
    } else {
      setSelectedProducts(selectedProducts.filter((item) => item.product.id !== productId));
    }
  };

  const deleteProduct = (productId: string) => {
    setSelectedProducts(selectedProducts.filter((item) => item.product.id !== productId));
  };

  const handleAddPackToCart = () => {
    selectedProducts.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        addToCart(item.product);
      }
    });
    setSelectedProducts([]);
  };

  return (
    <Box style={{ background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)' }}>
      <Container size="xl" py={60}>
            <LoadingButton
              component={Link}
              href="/produits"
              variant="subtle"
              leftSection={<IconArrowLeft size={18} />}
              mb="xl"
            >
              Retour aux produits
            </LoadingButton>

            <Group justify="space-between" mb="xl" align="flex-start">
              <div>
                <Title order={1} mb="xs">
                  Créez votre pack personnalisé
                </Title>
                <Text c="dimmed" size="lg">
                  Sélectionnez vos produits et bénéficiez de réductions progressives
                </Text>
              </div>

              <Badge
                size="xl"
                variant="gradient"
                gradient={{ from: 'greenCBD', to: 'teal' }}
                leftSection={<IconSparkles size={16} />}
              >
                {discount > 0 ? `-${(discount * 100).toFixed(0)}%` : 'Commencez !'}
              </Badge>
            </Group>

            <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
              {/* Available Products */}
              <Stack gap="lg">
                <Card padding="lg" radius="md" withBorder className="glass-card">
                  <Group justify="space-between" mb="md">
                    <Title order={3}>Produits disponibles</Title>
                    <Badge variant="light" color="greenCBD">
                      {availableProducts.length} produits
                    </Badge>
                  </Group>

                  <Stack gap="md" style={{ maxHeight: 600, overflowY: 'auto' }}>
                    {availableProducts.map((product) => (
                      <ProductItem key={product.id} product={product} onAdd={addProduct} />
                    ))}
                  </Stack>
                </Card>
              </Stack>

              {/* Selected Pack */}
              <Stack gap="lg">
                <Card padding="lg" radius="md" withBorder className="glass-card">
                  <Group justify="space-between" mb="md">
                    <Group gap="xs">
                      <IconPackage size={24} color="#26b872" />
                      <Title order={3}>Votre pack</Title>
                    </Group>
                    <Badge variant="light" color="greenCBD">
                      {selectedProducts.reduce((sum, item) => sum + item.quantity, 0)} produits
                    </Badge>
                  </Group>

                  {selectedProducts.length === 0 ? (
                    <Box p="xl" style={{ textAlign: 'center' }}>
                      <IconPackage size={64} stroke={1} color="#d0f0e0" />
                      <Text c="dimmed" mt="md">
                        Votre pack est vide
                      </Text>
                      <Text size="sm" c="dimmed" mt="xs">
                        Cliquez sur un produit pour l'ajouter
                      </Text>
                    </Box>
                  ) : (
                    <>
                      <Stack gap="md" style={{ maxHeight: 400, overflowY: 'auto' }}>
                        {selectedProducts.map((item) => (
                          <motion.div
                            key={item.product.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Box className="glass-card" p="md">
                              <Group wrap="nowrap">
                                <Box
                                  style={{
                                    width: 50,
                                    height: 50,
                                    borderRadius: 8,
                                    overflow: 'hidden',
                                    flexShrink: 0,
                                    background: 'var(--gradient-soft)',
                                  }}
                                >
                                  {item.product.image ? (
                                    <Image
                                      src={item.product.image}
                                      alt={item.product.name}
                                      fit="cover"
                                      h={50}
                                    />
                                  ) : (
                                    <Box
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '100%',
                                      }}
                                    >
                                      <Text size="xs" c="dimmed">
                                        CBD
                                      </Text>
                                    </Box>
                                  )}
                                </Box>

                                <Stack gap={4} style={{ flex: 1 }}>
                                  <Text fw={600} size="sm">
                                    {item.product.name}
                                  </Text>
                                  <Text size="xs" c="dimmed">
                                    {item.product.price.toFixed(2)} € × {item.quantity}
                                  </Text>
                                </Stack>

                                <Group gap="xs">
                                  <ActionIcon
                                    size="sm"
                                    variant="light"
                                    color="red"
                                    onClick={() => removeProduct(item.product.id)}
                                  >
                                    <IconMinus size={14} />
                                  </ActionIcon>
                                  <Text fw={600}>{item.quantity}</Text>
                                  <ActionIcon
                                    size="sm"
                                    variant="light"
                                    color="green"
                                    onClick={() => addProduct(item.product)}
                                  >
                                    <IconPlus size={14} />
                                  </ActionIcon>
                                </Group>
                              </Group>
                            </Box>
                          </motion.div>
                        ))}
                      </Stack>

                      <Divider my="lg" />

                      {/* Discount info */}
                      <Box
                        p="md"
                        mb="md"
                        style={{
                          background: 'linear-gradient(135deg, #e7f9f0, #d0f0e0)',
                          borderRadius: 8,
                        }}
                      >
                        <Stack gap="xs">
                          <Text size="sm" fw={600} c="greenCBD">
                            Réductions progressives :
                          </Text>
                          <Group gap="md">
                            <Badge
                              variant={
                                selectedProducts.reduce((sum, item) => sum + item.quantity, 0) >= 2
                                  ? 'filled'
                                  : 'light'
                              }
                              color="green"
                            >
                              2+ = -10%
                            </Badge>
                            <Badge
                              variant={
                                selectedProducts.reduce((sum, item) => sum + item.quantity, 0) >= 3
                                  ? 'filled'
                                  : 'light'
                              }
                              color="blue"
                            >
                              3+ = -15%
                            </Badge>
                            <Badge
                              variant={
                                selectedProducts.reduce((sum, item) => sum + item.quantity, 0) >= 5
                                  ? 'filled'
                                  : 'light'
                              }
                              color="orange"
                            >
                              5+ = -20%
                            </Badge>
                          </Group>
                        </Stack>
                      </Box>

                      {/* Price summary */}
                      <Stack gap="xs">
                        <Group justify="space-between">
                          <Text c="dimmed">Sous-total</Text>
                          <Text>{totalPrice.toFixed(2)} €</Text>
                        </Group>

                        {discount > 0 && (
                          <Group justify="space-between">
                            <Text c="green" fw={600}>
                              Réduction ({(discount * 100).toFixed(0)}%)
                            </Text>
                            <Text c="green" fw={600}>
                              -{(totalPrice * discount).toFixed(2)} €
                            </Text>
                          </Group>
                        )}

                        <Divider />

                        <Group justify="space-between">
                          <Text fw={700} size="xl">
                            Total
                          </Text>
                          <Text fw={900} size="xl" c="greenCBD">
                            {finalPrice.toFixed(2)} €
                          </Text>
                        </Group>
                      </Stack>

                      <LoadingButton
                        fullWidth
                        size="lg"
                        mt="lg"
                        variant="gradient"
                        gradient={{ from: 'greenCBD', to: 'teal' }}
                        leftSection={<IconShoppingCart size={20} />}
                        onClick={handleAddPackToCart}
                      >
                        Ajouter le pack au panier
                      </LoadingButton>
                    </>
                  )}
                </Card>
              </Stack>
            </SimpleGrid>
      </Container>
    </Box>
  );
}

function LoadingSkeleton() {
  return (
    <Box style={{ background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)' }}>
      <Container size="xl" py={60}>
        <Skeleton height={40} width={200} mb="xl" />

        <Group justify="space-between" mb="xl" align="flex-start">
          <div>
            <Skeleton height={40} width={400} mb="xs" />
            <Skeleton height={24} width={300} />
          </div>
          <Skeleton height={40} width={150} />
        </Group>

        <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl">
          <Card padding="lg" radius="md" withBorder>
            <Skeleton height={30} width={200} mb="md" />
            <Stack gap="md">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} height={80} radius="md" />
              ))}
            </Stack>
          </Card>

          <Card padding="lg" radius="md" withBorder>
            <Skeleton height={30} width={200} mb="md" />
            <Skeleton height={200} />
          </Card>
        </SimpleGrid>
      </Container>
    </Box>
  );
}

export default function BuildYourPackPage() {
  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Suspense fallback={<LoadingSkeleton />}>
          <PackBuilderContent />
        </Suspense>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
