'use client';

import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  Stack,
  SimpleGrid,
  AppShell,
  Box,
  Card,
  Loader,
  Center,
  Group,
  Badge,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconLeaf,
  IconShield,
  IconTruck,
  IconArrowRight,
} from '@tabler/icons-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { BundleCard } from '@/components/BundleCard';
import { PageTransition } from '@/components/PageTransition';
import { useFeaturedProducts } from '@/lib/hooks/useProducts';
import { useFeaturedBundles } from '@/lib/hooks/useBundles';

export default function HomePage() {
  const { products: featuredProducts, loading } = useFeaturedProducts();
  const { bundles: featuredBundles, loading: bundlesLoading } = useFeaturedBundles();

  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <PageTransition>
        {/* Hero Section - Base */}
        <Box
          style={{
            background: 'var(--gradient-primary)',
            minHeight: '500px',
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Container size="xl" py={60}>
            <Stack gap="xl" className="fade-in">
              {/* Badge urgence */}
              <Group gap="xs">
                <Badge
                  variant="filled"
                  color="orange"
                  size="lg"
                  style={{
                    background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
                    animation: 'pulse 2s infinite',
                  }}
                >
                  🔥 Offre limitée : -20% sur une sélection
                </Badge>
                <Badge
                  variant="filled"
                  color="dark"
                  size="md"
                >
                  🚚 Livraison 48h
                </Badge>
              </Group>

              {/* Titre avec social proof */}
              <Box>
                <Title
                  size={48}
                  c="white"
                  style={{
                    lineHeight: 1.15,
                    fontWeight: 700,
                    letterSpacing: '-0.5px',
                  }}
                >
                  Découvrez les bienfaits du CBD
                </Title>
                <Group gap={4} mt="md">
                  <Group gap={2}>
                    {[...Array(5)].map((_, i) => (
                      <Text key={i} size="xl" style={{ color: '#ffd700' }}>★</Text>
                    ))}
                  </Group>
                  <Text size="sm" c="white" opacity={0.9} fw={600}>
                    4.8/5
                  </Text>
                  <Text size="sm" c="white" opacity={0.7}>
                    (2,847 avis clients)
                  </Text>
                </Group>
              </Box>

              <Text size="lg" c="white" opacity={0.95} style={{ lineHeight: 1.7 }}>
                Tous nos produits sont <strong>100% légaux en France</strong>, testés en
                laboratoire et respectent la réglementation européenne avec un
                taux de THC inférieur à 0,3%.
              </Text>

              {/* Trust badges inline */}
              <Group gap="xl" mt="xs">
                <Group gap={8}>
                  <IconShield size={20} color="white" style={{ opacity: 0.9 }} />
                  <Text size="sm" c="white" fw={600}>
                    Paiement sécurisé
                  </Text>
                </Group>
                <Group gap={8}>
                  <IconTruck size={20} color="white" style={{ opacity: 0.9 }} />
                  <Text size="sm" c="white" fw={600}>
                    Livraison gratuite dès 50€
                  </Text>
                </Group>
                <Group gap={8}>
                  <IconLeaf size={20} color="white" style={{ opacity: 0.9 }} />
                  <Text size="sm" c="white" fw={600}>
                    100% Bio
                  </Text>
                </Group>
              </Group>

              {/* CTA */}
              <Group gap="md" mt="md">
                <LoadingButton
                  component={Link}
                  href="/produits"
                  size="xl"
                  variant="white"
                  rightSection={<IconArrowRight size={20} />}
                  style={{
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                    height: '56px',
                  }}
                >
                  Découvrir nos produits
                </LoadingButton>
                <LoadingButton
                  component={Link}
                  href="/pack"
                  size="xl"
                  variant="outline"
                  color="white"
                  style={{ height: '56px' }}
                >
                  Créer mon pack
                </LoadingButton>
              </Group>

              {/* Mini social proof */}
              <Text size="xs" c="white" opacity={0.7} mt="xs">
                ✓ Plus de 15 000 clients satisfaits • ✓ Expédition sous 24h • ✓ SAV réactif 7j/7
              </Text>
            </Stack>
          </Container>
        </Box>

        {/* Features Section */}
        <Container size="xl" py={50}>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
            <Card className="scale-in" padding="lg" radius="md" withBorder>
              <Stack gap="sm" align="center" ta="center">
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    background: 'var(--gradient-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconLeaf size={26} color="var(--mantine-color-greenCBD-6)" />
                </div>
                <Title order={3} size="h4">100% Naturel</Title>
                <Text c="dimmed" size="sm">
                  Produits CBD de qualité premium, issus de cultures biologiques
                  européennes
                </Text>
              </Stack>
            </Card>

            <Card className="scale-in" padding="lg" radius="md" withBorder>
              <Stack gap="sm" align="center" ta="center">
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    background: 'var(--gradient-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconShield
                    size={26}
                    color="var(--mantine-color-greenCBD-6)"
                  />
                </div>
                <Title order={3} size="h4">Testé en laboratoire</Title>
                <Text c="dimmed" size="sm">
                  Chaque produit est analysé pour garantir sa conformité et sa
                  qualité
                </Text>
              </Stack>
            </Card>

            <Card className="scale-in" padding="lg" radius="md" withBorder>
              <Stack gap="sm" align="center" ta="center">
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    background: 'var(--gradient-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconTruck size={26} color="var(--mantine-color-greenCBD-6)" />
                </div>
                <Title order={3} size="h4">Livraison rapide</Title>
                <Text c="dimmed" size="sm">
                  Expédition sous 24h et livraison suivie partout en France
                </Text>
              </Stack>
            </Card>
          </SimpleGrid>
        </Container>

        {/* Featured Products */}
        <Box style={{ background: '#f8f9fa' }} py={50}>
          <Container size="xl">
            <Stack gap="lg">
              <div>
                <Title order={2} ta="center" mb="xs" size="h2">
                  Nos produits en vedette
                </Title>
                <Text size="md" c="dimmed" ta="center">
                  Découvrez notre sélection de produits CBD les plus populaires
                </Text>
              </div>

              {loading ? (
                <Center py={60}>
                  <Loader size="lg" />
                </Center>
              ) : featuredProducts.length === 0 ? (
                <Text ta="center" c="dimmed" py={60}>
                  Aucun produit en vedette pour le moment
                </Text>
              ) : (
                <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
                  {featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </SimpleGrid>
              )}

              <Group justify="center" mt="md">
                <LoadingButton
                  component={Link}
                  href="/produits"
                  size="md"
                  rightSection={<IconArrowRight size={18} />}
                >
                  Voir tous les produits
                </LoadingButton>
              </Group>
            </Stack>
          </Container>
        </Box>

        {/* Featured Bundles */}
        {featuredBundles.length > 0 && (
          <Container size="xl" py={50}>
            <Stack gap="lg">
              <div>
                <Title order={2} ta="center" mb="xs" size="h2">
                  Nos packs vedettes
                </Title>
                <Text size="md" c="dimmed" ta="center">
                  Économisez avec nos packs de produits soigneusement sélectionnés
                </Text>
              </div>

              {bundlesLoading ? (
                <Center py={60}>
                  <Loader size="lg" />
                </Center>
              ) : (
                <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
                  {featuredBundles.map((bundle) => (
                    <BundleCard key={bundle.id} bundle={bundle} />
                  ))}
                </SimpleGrid>
              )}

              <Group justify="center" mt="md">
                <LoadingButton
                  component={Link}
                  href="/packs"
                  size="md"
                  rightSection={<IconArrowRight size={18} />}
                  variant="outline"
                >
                  Voir tous les packs
                </LoadingButton>
              </Group>
            </Stack>
          </Container>
        )}

        <Footer />
        </PageTransition>
      </AppShell.Main>
    </AppShell>
  );
}
