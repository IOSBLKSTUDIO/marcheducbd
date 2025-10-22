'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Group,
  Card,
  Image,
  Badge,
  Grid,
  Loader,
  Center,
  Box,
  ActionIcon,
  Divider,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconHeart,
  IconShoppingCart,
  IconTrash,
  IconArrowLeft,
  IconHeartBroken,
} from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useWishlist } from '@/lib/hooks/useWishlist';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { notifications } from '@mantine/notifications';

export default function WishlistPage() {
  const { user } = useAuth();
  const { wishlist, loading, itemCount, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [removing, setRemoving] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const handleRemove = async (productId: string, productName: string) => {
    setRemoving(productId);
    try {
      await removeFromWishlist(productId);
      notifications.show({
        title: 'Produit retiré',
        message: `${productName} a été retiré de vos favoris`,
        color: 'blue',
      });
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de retirer le produit',
        color: 'red',
      });
    } finally {
      setRemoving(null);
    }
  };

  const handleAddToCart = (productId: string, productName: string) => {
    const item = wishlist.find((w) => w.productId === productId);
    if (item?.product) {
      addToCart(item.product);
      notifications.show({
        title: 'Ajouté au panier',
        message: `${productName} a été ajouté à votre panier`,
        color: 'green',
        icon: <IconShoppingCart size={18} />,
      });
    }
  };

  const handleClearWishlist = async () => {
    if (!confirm('Êtes-vous sûr de vouloir vider votre liste de souhaits ?')) {
      return;
    }

    setClearing(true);
    try {
      await clearWishlist();
      notifications.show({
        title: 'Liste vidée',
        message: 'Votre liste de souhaits a été vidée',
        color: 'blue',
      });
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de vider la liste',
        color: 'red',
      });
    } finally {
      setClearing(false);
    }
  };

  if (!user) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={60}>
            <Card p="xl" ta="center">
              <IconHeart size={64} stroke={1} color="var(--mantine-color-dimmed)" />
              <Title order={2} mt="md">
                Connectez-vous pour voir vos favoris
              </Title>
              <Text c="dimmed" mt="xs">
                Créez un compte ou connectez-vous pour sauvegarder vos produits préférés
              </Text>
              <Group justify="center" mt="xl">
                <LoadingButton component={Link} href="/connexion">
                  Se connecter
                </LoadingButton>
                <LoadingButton component={Link} href="/inscription" variant="outline">
                  Créer un compte
                </LoadingButton>
              </Group>
            </Card>
          </Container>
        </AppShell.Main>
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={60}>
            <Center style={{ minHeight: '50vh' }}>
              <Loader size="lg" />
            </Center>
          </Container>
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
              <div>
                <LoadingButton
                  component={Link}
                  href="/produits"
                  variant="subtle"
                  leftSection={<IconArrowLeft size={18} />}
                  mb="sm"
                >
                  Retour aux produits
                </LoadingButton>
                <Group gap="xs">
                  <IconHeart size={32} color="var(--mantine-color-red-6)" />
                  <Title order={1}>Ma liste de souhaits</Title>
                </Group>
                <Text c="dimmed" size="lg" mt="xs">
                  {itemCount} produit{itemCount > 1 ? 's' : ''} sauvegardé{itemCount > 1 ? 's' : ''}
                </Text>
              </div>

              {itemCount > 0 && (
                <LoadingButton
                  variant="outline"
                  color="red"
                  onClick={handleClearWishlist}
                  loading={clearing}
                  leftSection={<IconTrash size={18} />}
                >
                  Vider la liste
                </LoadingButton>
              )}
            </Group>

            {wishlist.length === 0 ? (
              <Card p="xl" ta="center">
                <IconHeartBroken size={64} stroke={1} color="var(--mantine-color-dimmed)" />
                <Title order={3} mt="md" c="dimmed">
                  Votre liste de souhaits est vide
                </Title>
                <Text c="dimmed" mt="xs">
                  Parcourez notre catalogue et ajoutez vos produits préférés
                </Text>
                <LoadingButton
                  component={Link}
                  href="/produits"
                  mt="xl"
                  size="lg"
                >
                  Découvrir nos produits
                </LoadingButton>
              </Card>
            ) : (
              <AnimatePresence>
                <Grid gutter="lg">
                  {wishlist.map((item) => {
                    if (!item.product) return null;

                    const product = item.product;
                    const isOutOfStock = product.stock === 0;

                    return (
                      <Grid.Col key={item.productId} span={{ base: 12, sm: 6, md: 4, lg: 3 }}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Card
                            className="glass-card hover-lift"
                            radius="md"
                            style={{
                              height: '100%',
                              position: 'relative',
                            }}
                          >
                            {/* Remove button */}
                            <Box style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
                              <ActionIcon
                                color="red"
                                variant="filled"
                                onClick={() => handleRemove(item.productId, product.name)}
                                loading={removing === item.productId}
                              >
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Box>

                            {/* Product Image */}
                            <Card.Section>
                              <Link href={`/produits/${product.id}`}>
                                <Box
                                  style={{
                                    width: '100%',
                                    height: 180,
                                    position: 'relative',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {product.image ? (
                                    <Image
                                      src={product.image}
                                      alt={product.name}
                                      fit="cover"
                                      h={180}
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
                                      }}
                                    >
                                      <Text size="lg" fw={500} c="dimmed">
                                        {product.name}
                                      </Text>
                                    </Box>
                                  )}
                                </Box>
                              </Link>
                            </Card.Section>

                            {/* Content */}
                            <Stack gap="xs" mt="sm" p="sm">
                              <Link
                                href={`/produits/${product.id}`}
                                style={{ textDecoration: 'none', color: 'inherit' }}
                              >
                                <Text fw={700} size="md" lineClamp={2}>
                                  {product.name}
                                </Text>
                              </Link>

                              <Group gap="xs">
                                <Badge variant="light" color="greenCBD" size="sm">
                                  CBD {product.cbdContent}%
                                </Badge>
                                {isOutOfStock && (
                                  <Badge variant="filled" color="red" size="sm">
                                    Rupture
                                  </Badge>
                                )}
                              </Group>

                              <Divider my="xs" />

                              <Group justify="space-between" align="center">
                                <Text size="lg" fw={900} c="greenCBD">
                                  {product.price.toFixed(2)} €
                                </Text>
                              </Group>

                              <LoadingButton
                                fullWidth
                                leftSection={<IconShoppingCart size={16} />}
                                onClick={() => handleAddToCart(item.productId, product.name)}
                                disabled={isOutOfStock}
                                size="sm"
                              >
                                {isOutOfStock ? 'Rupture de stock' : 'Ajouter au panier'}
                              </LoadingButton>
                            </Stack>
                          </Card>
                        </motion.div>
                      </Grid.Col>
                    );
                  })}
                </Grid>
              </AnimatePresence>
            )}
          </Stack>
        </Container>

        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
