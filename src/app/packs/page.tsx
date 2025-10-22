'use client';

import { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  SimpleGrid,
  AppShell,
  Stack,
  Group,
  Select,
  Skeleton,
  Badge,
  Loader,
  Center,
  Box,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BundleCard } from '@/components/BundleCard';
import { useBundles } from '@/lib/hooks/useBundles';
import { IconPackage, IconArrowLeft, IconSparkles } from '@tabler/icons-react';

function PacksContent() {
  const [sortBy, setSortBy] = useState<string>('featured');
  const { bundles: allBundles, loading } = useBundles();

  const sortedBundles = useMemo(() => {
    let bundles = [...allBundles];

    switch (sortBy) {
      case 'price-asc':
        bundles.sort((a, b) => a.bundlePrice - b.bundlePrice);
        break;
      case 'price-desc':
        bundles.sort((a, b) => b.bundlePrice - a.bundlePrice);
        break;
      case 'savings':
        bundles.sort((a, b) => (b.savings || 0) - (a.savings || 0));
        break;
      case 'name':
        bundles.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
        bundles.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
        break;
    }

    return bundles;
  }, [allBundles, sortBy]);

  return (
    <Container size="xl" py={60}>
      <Stack gap="xl">
        {/* Header */}
        <div>
          <LoadingButton
            component={Link}
            href="/"
            variant="subtle"
            leftSection={<IconArrowLeft size={18} />}
            mb="md"
          >
            Retour à l'accueil
          </LoadingButton>

          <Group justify="space-between" align="center" wrap="wrap">
            <div>
              <Group gap="xs" mb="xs">
                <IconPackage size={32} color="var(--mantine-color-greenCBD-6)" />
                <Title order={1}>Nos packs CBD</Title>
              </Group>
              <Text size="lg" c="dimmed">
                Découvrez nos packs de produits CBD et profitez d'économies exclusives
              </Text>
            </div>

            {allBundles.length > 0 && (
              <Badge
                size="xl"
                variant="gradient"
                gradient={{ from: 'greenCBD', to: 'teal' }}
                leftSection={<IconSparkles size={16} />}
              >
                {allBundles.length} pack{allBundles.length > 1 ? 's' : ''} disponible
                {allBundles.length > 1 ? 's' : ''}
              </Badge>
            )}
          </Group>
        </div>

        {/* Filters */}
        <Group justify="space-between" align="flex-end">
          <Box>
            <Text size="sm" c="dimmed" mb="xs">
              Choisissez parmi nos packs soigneusement sélectionnés
            </Text>
            <Group gap="md">
              <LoadingButton
                component={Link}
                href="/pack"
                variant="outline"
                size="sm"
              >
                Ou créez votre pack personnalisé
              </LoadingButton>
            </Group>
          </Box>

          <Select
            label="Trier par"
            value={sortBy}
            onChange={(value) => setSortBy(value || 'featured')}
            data={[
              { value: 'featured', label: 'En vedette' },
              { value: 'savings', label: 'Économies' },
              { value: 'price-asc', label: 'Prix croissant' },
              { value: 'price-desc', label: 'Prix décroissant' },
              { value: 'name', label: 'Nom' },
            ]}
            style={{ width: 200 }}
          />
        </Group>

        {/* Bundles Grid */}
        {loading ? (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} height={450} radius="md" />
            ))}
          </SimpleGrid>
        ) : sortedBundles.length === 0 ? (
          <Box py={80} ta="center">
            <IconPackage size={64} stroke={1} color="var(--mantine-color-dimmed)" />
            <Title order={3} mt="md" c="dimmed">
              Aucun pack disponible pour le moment
            </Title>
            <Text c="dimmed" mt="xs">
              Revenez bientôt pour découvrir nos offres exclusives
            </Text>
            <Group justify="center" mt="xl">
              <LoadingButton component={Link} href="/produits" variant="outline">
                Découvrir nos produits
              </LoadingButton>
              <LoadingButton component={Link} href="/pack">
                Créer mon pack personnalisé
              </LoadingButton>
            </Group>
          </Box>
        ) : (
          <>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
              {sortedBundles.map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} />
              ))}
            </SimpleGrid>

            {/* Info box */}
            <Box
              p="lg"
              mt="xl"
              style={{
                background: 'linear-gradient(135deg, #e7f9f0, #d0f0e0)',
                borderRadius: 'var(--mantine-radius-md)',
              }}
            >
              <Group gap="md" align="flex-start">
                <IconSparkles size={24} color="var(--mantine-color-greenCBD-6)" />
                <div style={{ flex: 1 }}>
                  <Text fw={600} size="lg" mb="xs">
                    Pourquoi choisir nos packs ?
                  </Text>
                  <Text size="sm" c="dimmed">
                    Nos packs sont soigneusement composés pour vous offrir une expérience complète du CBD.
                    Chaque pack combine des produits complémentaires à un prix avantageux, vous permettant
                    d'économiser jusqu'à 30% par rapport à l'achat séparé des produits.
                  </Text>
                </div>
              </Group>
            </Box>
          </>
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
          <Skeleton height={40} width={200} mb="md" />
          <Skeleton height={40} width={300} mb="xs" />
          <Skeleton height={24} width={400} />
        </div>
        <Group justify="space-between">
          <Skeleton height={40} width={300} />
          <Skeleton height={56} width={200} />
        </Group>
        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} height={450} radius="md" />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}

export default function PacksPage() {
  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Suspense fallback={<LoadingSkeleton />}>
          <PacksContent />
        </Suspense>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
