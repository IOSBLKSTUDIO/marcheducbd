'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Container,
  Title,
  Text,
  SimpleGrid,
  AppShell,
  Stack,
  SegmentedControl,
  Group,
  Select,
  Skeleton,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { useProducts } from '@/lib/hooks/useProducts';
import { ProductCategory } from '@/types';
import { Loader, Center } from '@mantine/core';

function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    categoryParam || 'tous'
  );
  const [sortBy, setSortBy] = useState<string>('featured');

  const { products: allProducts, loading } = useProducts();

  const categories = [
    { value: 'tous', label: 'Tous' },
    { value: 'huiles', label: 'Huiles' },
    { value: 'fleurs', label: 'Fleurs' },
    { value: 'cosmetiques', label: 'Cosmétiques' },
    { value: 'infusions', label: 'Infusions' },
    { value: 'resines', label: 'Résines' },
    { value: 'vapotage', label: 'Vapotage' },
  ];

  const filteredAndSortedProducts = useMemo(() => {
    let products = [...allProducts];

    // Filter by category
    if (selectedCategory && selectedCategory !== 'tous') {
      products = products.filter((p) => p.category === selectedCategory);
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        products.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        products.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
        products.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
        break;
    }

    return products;
  }, [allProducts, selectedCategory, sortBy]);

  return (
    <Container size="xl" py={60}>
      <Stack gap="xl">
        <div>
          <Title order={1} mb="xs">
            Nos produits CBD
          </Title>
          <Text size="lg" c="dimmed">
            Parcourez notre catalogue complet de produits CBD légaux
          </Text>
        </div>

        <Group justify="space-between" align="flex-end">
          <div style={{ flex: 1 }}>
            <Text size="sm" fw={500} mb="xs">
              Catégories
            </Text>
            <SegmentedControl
              value={selectedCategory || 'tous'}
              onChange={setSelectedCategory}
              data={categories}
            />
          </div>

          <Select
            label="Trier par"
            value={sortBy}
            onChange={(value) => setSortBy(value || 'featured')}
            data={[
              { value: 'featured', label: 'En vedette' },
              { value: 'price-asc', label: 'Prix croissant' },
              { value: 'price-desc', label: 'Prix décroissant' },
              { value: 'name', label: 'Nom' },
            ]}
            style={{ width: 200 }}
          />
        </Group>

        <Text c="dimmed">
          {filteredAndSortedProducts.length} produit
          {filteredAndSortedProducts.length > 1 ? 's' : ''} trouvé
          {filteredAndSortedProducts.length > 1 ? 's' : ''}
        </Text>

        {loading ? (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} height={350} radius="md" />
            ))}
          </SimpleGrid>
        ) : filteredAndSortedProducts.length === 0 ? (
          <Text ta="center" c="dimmed" py={60}>
            Aucun produit trouvé dans cette catégorie
          </Text>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
            {filteredAndSortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Container>
  );
}

function LoadingSkeleton() {
  return (
    <Container size="xl" py={60}>
      <Stack gap="xl">
        <div>
          <Skeleton height={40} width={300} mb="xs" />
          <Skeleton height={24} width={400} />
        </div>
        <Group justify="space-between" align="flex-end">
          <Skeleton height={40} width={600} />
          <Skeleton height={56} width={200} />
        </Group>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} height={350} radius="md" />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}

export default function ProduitsPage() {
  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Suspense fallback={<LoadingSkeleton />}>
          <ProductsContent />
        </Suspense>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
