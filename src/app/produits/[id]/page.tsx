'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Group,
  Badge,
  Rating,
  NumberInput,
  Grid,
  Box,
  Divider,
  Card,
  Loader,
  Center,
  Image,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { IconShoppingCart, IconArrowLeft } from '@tabler/icons-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { QuantityDiscountsDisplay } from '@/components/QuantityDiscountsDisplay';
import { ProductReviews } from '@/components/reviews/ProductReviews';
import { useProduct } from '@/lib/hooks/useProducts';
import { useCart } from '@/lib/CartContext';

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { product, loading } = useProduct(resolvedParams.id);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  if (loading) {
    return (
      <AppShell header={{ height: 52 }} padding={0}>
        <Header />
        <AppShell.Main style={{ paddingTop: '52px' }}>
          <Container size="xl" py={60}>
            <Center style={{ minHeight: '50vh' }}>
              <Loader size="lg" />
            </Center>
          </Container>
        </AppShell.Main>
      </AppShell>
    );
  }

  if (!product) {
    return (
      <AppShell header={{ height: 52 }} padding={0}>
        <Header />
        <AppShell.Main style={{ paddingTop: '52px' }}>
          <Container size="xl" py={60}>
            <Stack align="center" gap="md">
              <Text size="xl" fw={600}>Produit non trouvé</Text>
              <Text c="dimmed">Le produit que vous recherchez n'existe pas ou n'est plus disponible.</Text>
              <LoadingButton
                component={Link}
                href="/produits"
                leftSection={<IconArrowLeft size={18} />}
              >
                Retour aux produits
              </LoadingButton>
            </Stack>
          </Container>
        </AppShell.Main>
      </AppShell>
    );
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      huiles: 'Huiles',
      fleurs: 'Fleurs',
      cosmetiques: 'Cosmétiques',
      infusions: 'Infusions',
      resines: 'Résines',
      alimentaire: 'Alimentaire',
      vapotage: 'Vapotage',
    };
    return labels[category] || category;
  };

  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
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

          <Grid gutter="xl">
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Box
                style={{
                  width: '100%',
                  height: 500,
                  background: 'var(--gradient-soft)',
                  borderRadius: 'var(--mantine-radius-md)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fit="contain"
                    h={500}
                    w="100%"
                    fallbackSrc="https://placehold.co/600x600?text=Image"
                  />
                ) : (
                  <Title order={2} c="dimmed" ta="center" px="xl">
                    {product.name}
                  </Title>
                )}
              </Box>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="lg">
                <div>
                  <Badge color="greenCBD" variant="light" mb="sm">
                    {getCategoryLabel(product.category)}
                  </Badge>
                  <Title order={1} mb="xs">
                    {product.name}
                  </Title>
                  {product.rating && (
                    <Group gap="xs">
                      <Rating
                        value={product.rating}
                        fractions={2}
                        readOnly
                        size="md"
                      />
                      <Text size="sm" c="dimmed">
                        ({product.reviews} avis)
                      </Text>
                    </Group>
                  )}
                </div>

                <Text size="xl" fw={700} c="greenCBD">
                  {product.price.toFixed(2)} €
                </Text>

                <Divider />

                <Text>{product.description}</Text>

                <Card withBorder>
                  <Stack gap="sm">
                    <Text fw={600} size="lg">
                      Informations produit
                    </Text>
                    <Group justify="space-between">
                      <Text c="dimmed">Teneur en CBD :</Text>
                      <Badge color="green">{product.cbdContent}%</Badge>
                    </Group>
                    <Group justify="space-between">
                      <Text c="dimmed">Teneur en THC :</Text>
                      <Badge color="gray">
                        {'<'} {product.thcContent}%
                      </Badge>
                    </Group>
                    <Group justify="space-between">
                      <Text c="dimmed">Stock disponible :</Text>
                      <Text fw={500}>{product.stock} unités</Text>
                    </Group>
                  </Stack>
                </Card>

                {/* Quantity Discounts */}
                <QuantityDiscountsDisplay
                  productId={product.id}
                  category={product.category}
                  basePrice={product.price}
                  currentQuantity={quantity}
                />

                <Divider />

                <div>
                  <Text fw={500} mb="sm">
                    Quantité
                  </Text>
                  <NumberInput
                    value={quantity}
                    onChange={(value) => setQuantity(Number(value))}
                    min={1}
                    max={product.stock}
                    style={{ maxWidth: 120 }}
                  />
                </div>

                <LoadingButton
                  size="lg"
                  leftSection={<IconShoppingCart size={20} />}
                  onClick={() => addToCart(product, quantity)}
                  disabled={product.stock === 0}
                  fullWidth
                >
                  {product.stock === 0
                    ? 'Rupture de stock'
                    : 'Ajouter au panier'}
                </LoadingButton>

                <Text size="sm" c="dimmed" ta="center">
                  Livraison gratuite dès 50€ d'achat
                </Text>
              </Stack>
            </Grid.Col>
          </Grid>

          {/* Additional Information */}
          <Card mt="xl" padding="xl">
            <Stack gap="lg">
              <Title order={3}>Informations légales</Title>
              <Text>
                Ce produit contient moins de 0,3% de THC et est conforme à la
                législation française et européenne. Nos produits ne sont pas
                destinés à diagnostiquer, traiter, guérir ou prévenir une
                maladie. Consultez votre médecin avant utilisation.
              </Text>
              <Text>
                Produit réservé aux adultes. Tenir hors de portée des enfants.
                Ne pas conduire après consommation.
              </Text>
            </Stack>
          </Card>

          {/* Reviews Section */}
          <ProductReviews productId={product.id} productName={product.name} />
        </Container>

        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
