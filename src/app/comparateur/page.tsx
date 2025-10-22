'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Table,
  Group,
  Badge,
  Image,
  Stack,
  ActionIcon,
  Box,
  Rating,
  Divider,
  Paper,
  Skeleton,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconX,
  IconShoppingCart,
  IconArrowLeft,
  IconSparkles,
  IconCheck,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useProducts } from '@/lib/hooks/useProducts';
import { useCart } from '@/lib/CartContext';
import { Product } from '@/types';

function ComparatorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids = searchParams.get('ids')?.split(',') || [];
    const selected = products.filter((p) => ids.includes(p.id));
    setSelectedProducts(selected);
  }, [searchParams, products]);

  const removeProduct = (id: string) => {
    const updated = selectedProducts.filter((p) => p.id !== id);
    const newIds = updated.map((p) => p.id).join(',');
    router.push(`/comparateur?ids=${newIds}`);
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      huiles: 'Huiles',
      fleurs: 'Fleurs',
      cosmetiques: 'Cosmétiques',
      infusions: 'Infusions',
      resines: 'Résines',
      vapotage: 'Vapotage',
    };
    return labels[category] || category;
  };

  if (selectedProducts.length === 0) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={80}>
            <Stack align="center" gap="xl">
              <Title order={2}>Aucun produit à comparer</Title>
              <Text c="dimmed" ta="center">
                Sélectionnez des produits depuis la page produits pour les comparer
              </Text>
              <LoadingButton component={Link} href="/produits" size="lg">
                Découvrir nos produits
              </LoadingButton>
            </Stack>
          </Container>
          <Footer />
        </AppShell.Main>
      </AppShell>
    );
  }

  const comparisonData = [
    {
      label: 'Image',
      render: (product: Product) => (
        <Box style={{ width: 150, height: 150, position: 'relative' }}>
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fit="cover"
              h={150}
              radius="md"
            />
          ) : (
            <Box
              style={{
                width: '100%',
                height: '100%',
                background: 'var(--gradient-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
              }}
            >
              <Text size="sm" c="dimmed" ta="center">
                {product.name}
              </Text>
            </Box>
          )}
        </Box>
      ),
    },
    {
      label: 'Nom',
      render: (product: Product) => (
        <div>
          <Text fw={700} size="lg">
            {product.name}
          </Text>
          <Badge color="greenCBD" variant="light" size="sm" mt="xs">
            {getCategoryLabel(product.category)}
          </Badge>
        </div>
      ),
    },
    {
      label: 'Prix',
      render: (product: Product) => (
        <Text size="xl" fw={900} c="greenCBD">
          {product.price.toFixed(2)} €
        </Text>
      ),
    },
    {
      label: 'CBD',
      render: (product: Product) => (
        <Badge
          variant="gradient"
          gradient={{ from: 'green', to: 'teal' }}
          size="lg"
          leftSection={<IconSparkles size={14} />}
        >
          {product.cbdContent}%
        </Badge>
      ),
    },
    {
      label: 'THC',
      render: (product: Product) => (
        <Badge color="gray" variant="dot" size="lg">
          {'<'}{product.thcContent}%
        </Badge>
      ),
    },
    {
      label: 'Stock',
      render: (product: Product) => (
        <Badge
          color={product.stock > 20 ? 'green' : product.stock > 0 ? 'orange' : 'red'}
          variant="light"
          size="lg"
        >
          {product.stock === 0 ? 'Rupture' : `${product.stock} unités`}
        </Badge>
      ),
    },
    {
      label: 'Note',
      render: (product: Product) =>
        product.rating ? (
          <Stack gap="xs" align="center">
            <Rating value={product.rating} fractions={2} readOnly />
            <Text size="xs" c="dimmed">
              ({product.reviews} avis)
            </Text>
          </Stack>
        ) : (
          <Text c="dimmed" size="sm">
            Pas encore d'avis
          </Text>
        ),
    },
    {
      label: 'En vedette',
      render: (product: Product) =>
        product.featured ? (
          <IconCheck size={28} color="green" />
        ) : (
          <Text c="dimmed">-</Text>
        ),
    },
    {
      label: 'Description',
      render: (product: Product) => (
        <Text size="sm" lineClamp={3}>
          {product.description}
        </Text>
      ),
    },
    {
      label: 'Action',
      render: (product: Product) => (
        <Stack gap="sm">
          <LoadingButton
            leftSection={<IconShoppingCart size={18} />}
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            fullWidth
            variant="gradient"
            gradient={{ from: 'greenCBD', to: 'teal' }}
          >
            {product.stock === 0 ? 'Rupture' : 'Ajouter au panier'}
          </LoadingButton>
          <LoadingButton
            component={Link}
            href={`/produits/${product.id}`}
            variant="light"
            fullWidth
          >
            Voir détails
          </LoadingButton>
        </Stack>
      ),
    },
  ];

  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Box style={{ background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)' }}>
          <Container size="xl" py={60}>
            <Group justify="space-between" mb="xl">
              <div>
                <LoadingButton
                  component={Link}
                  href="/produits"
                  variant="subtle"
                  leftSection={<IconArrowLeft size={18} />}
                  mb="md"
                >
                  Retour aux produits
                </LoadingButton>
                <Title order={1}>Comparateur de produits</Title>
                <Text c="dimmed" size="lg" mt="xs">
                  Comparez jusqu'à 3 produits côte à côte
                </Text>
              </div>
            </Group>

            <Paper
              withBorder
              radius="lg"
              p={0}
              style={{ overflow: 'hidden' }}
              className="glass-card"
            >
              <Table highlightOnHover withColumnBorders>
                <Table.Thead>
                  <Table.Tr style={{ background: 'var(--gradient-soft)' }}>
                    <Table.Th style={{ width: 200 }}>
                      <Text fw={700}>Caractéristiques</Text>
                    </Table.Th>
                    {selectedProducts.map((product, index) => (
                      <Table.Th key={product.id} style={{ minWidth: 250 }}>
                        <motion.div
                          initial={{ opacity: 0, x: 50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Group justify="space-between">
                            <Text fw={700} size="sm">
                              Produit {index + 1}
                            </Text>
                            <ActionIcon
                              color="red"
                              variant="subtle"
                              onClick={() => removeProduct(product.id)}
                            >
                              <IconX size={18} />
                            </ActionIcon>
                          </Group>
                        </motion.div>
                      </Table.Th>
                    ))}
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {comparisonData.map((row, rowIndex) => (
                    <Table.Tr key={row.label}>
                      <Table.Td style={{ background: '#f8f9fa' }}>
                        <Text fw={600} size="sm">
                          {row.label}
                        </Text>
                      </Table.Td>
                      {selectedProducts.map((product, colIndex) => (
                        <Table.Td key={product.id}>
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: rowIndex * 0.05 + colIndex * 0.1 }}
                          >
                            {row.render(product)}
                          </motion.div>
                        </Table.Td>
                      ))}
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>

            {selectedProducts.length < 3 && (
              <Box mt="xl" p="xl" style={{ textAlign: 'center', background: '#f8f9fa', borderRadius: 12 }}>
                <Text c="dimmed" mb="md">
                  Vous pouvez comparer jusqu'à 3 produits
                </Text>
                <LoadingButton component={Link} href="/produits" variant="light">
                  Ajouter un produit à comparer
                </LoadingButton>
              </Box>
            )}
          </Container>
        </Box>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}

function LoadingSkeleton() {
  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Container size="xl" py={80}>
          <Stack align="center" gap="xl">
            <Skeleton height={40} width={300} />
            <Skeleton height={24} width={400} />
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}

export default function ComparatorPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <ComparatorContent />
    </Suspense>
  );
}
