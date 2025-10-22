'use client';

import Link from 'next/link';
import {
  Drawer,
  Stack,
  Text,
  Group,
  Image,
  ActionIcon,
  Divider,
  NumberInput,
  Badge,
  Box,
  Paper,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { IconTrash, IconShoppingCart, IconSparkles, IconGift, IconDiscount, IconTruck, IconStar } from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { FreeShippingProgress } from './FreeShippingProgress';

interface CartDrawerProps {
  opened: boolean;
  onClose: () => void;
}

export function CartDrawer({ opened, onClose }: CartDrawerProps) {
  const { items, removeFromCart, updateQuantity, total } = useCart();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <Drawer
        opened={opened}
        onClose={onClose}
        position="right"
        title="Votre panier"
        padding="lg"
        size="md"
      >
        <Stack align="center" justify="center" h="100%">
          <IconShoppingCart size={64} stroke={1} color="var(--mantine-color-gray-4)" />
          <Text c="dimmed" ta="center">
            Votre panier est vide
          </Text>
          <LoadingButton component={Link} href="/produits" onClick={onClose}>
            Découvrir nos produits
          </LoadingButton>
        </Stack>
      </Drawer>
    );
  }

  const shippingCost = total >= 50 ? 0 : 5.9;
  const finalTotal = total + shippingCost;

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      padding="lg"
      size="md"
      styles={{
        content: {
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fffe 100%)',
        },
        header: {
          borderBottom: '1px solid #e7f9f0',
          paddingBottom: '16px',
        },
      }}
      title={
        <Group gap="xs">
          <IconShoppingCart size={24} color="#26b872" />
          <Text fw={700} size="lg">
            Panier ({items.length})
          </Text>
        </Group>
      }
    >
      <Stack h="100%" justify="space-between" gap="lg">
        {/* Progress bar livraison gratuite */}
        <Box mt="md">
          <FreeShippingProgress />
        </Box>

        {/* Bannière d'incitation à l'inscription - uniquement pour les non-connectés */}
        {!user && items.length > 0 && (
          <motion.div
            key="welcome-banner"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Paper
              p="lg"
              radius="md"
              style={{
                background: 'linear-gradient(135deg, #26b872 0%, #1fa560 100%)',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Effet de brillance */}
              <Box
                style={{
                  position: 'absolute',
                  top: -50,
                  right: -50,
                  width: 150,
                  height: 150,
                  background: 'radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, transparent 70%)',
                  borderRadius: '50%',
                }}
              />

              <Stack gap="sm" style={{ position: 'relative' }}>
                <Group gap="xs">
                  <IconGift size={24} color="white" />
                  <Text size="lg" fw={700} c="white">
                    Offre de bienvenue !
                  </Text>
                  <Badge
                    variant="filled"
                    color="orange"
                    size="lg"
                    style={{
                      background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
                      animation: 'pulse 2s infinite',
                    }}
                  >
                    -10%
                  </Badge>
                </Group>

                <Text size="sm" c="white" style={{ opacity: 0.95 }}>
                  Inscrivez-vous maintenant et profitez de :
                </Text>

                <Stack gap="xs" ml="xs">
                  <Group gap={8}>
                    <IconDiscount size={16} color="white" />
                    <Text size="sm" c="white" fw={500}>
                      10% de réduction sur votre 1ère commande
                    </Text>
                  </Group>
                  <Group gap={8}>
                    <IconTruck size={16} color="white" />
                    <Text size="sm" c="white" fw={500}>
                      Livraison gratuite sans minimum
                    </Text>
                  </Group>
                  <Group gap={8}>
                    <IconStar size={16} color="white" />
                    <Text size="sm" c="white" fw={500}>
                      Accès prioritaire aux promotions exclusives
                    </Text>
                  </Group>
                  <Group gap={8}>
                    <IconGift size={16} color="white" />
                    <Text size="sm" c="white" fw={500}>
                      Un cadeau surprise dans votre 1er colis
                    </Text>
                  </Group>
                </Stack>

                <Group gap="sm" mt="xs">
                  <LoadingButton
                    component={Link}
                    href="/inscription"
                    size="md"
                    variant="white"
                    color="greenCBD"
                    fullWidth
                    onClick={onClose}
                    style={{
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    }}
                  >
                    Créer mon compte
                  </LoadingButton>
                </Group>

                <Text size="xs" c="white" ta="center" style={{ opacity: 0.8 }}>
                  Déjà inscrit ?{' '}
                  <Link
                    href="/connexion"
                    onClick={onClose}
                    style={{
                      color: 'white',
                      fontWeight: 700,
                      textDecoration: 'underline',
                    }}
                  >
                    Se connecter
                  </Link>
                </Text>
              </Stack>
            </Paper>
          </motion.div>
        )}

        {/* Liste des produits */}
        <Stack gap="md" style={{ flex: 1, overflowY: 'auto' }}>
          <AnimatePresence>
            {items.map((item, index) => (
              <motion.div
                key={item.product.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50, height: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Box
                  className="glass-card hover-lift"
                  p="md"
                  style={{
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <Group align="flex-start" wrap="nowrap">
                    <Box
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: '12px',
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
                          h={80}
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
                          <Text size="xs" c="dimmed" ta="center" px="xs">
                            {item.product.name}
                          </Text>
                        </Box>
                      )}
                    </Box>

                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Group justify="space-between" wrap="nowrap">
                        <Text fw={600} size="sm" lineClamp={2} style={{ flex: 1 }}>
                          {item.product.name}
                        </Text>
                        <ActionIcon
                          color="red"
                          variant="subtle"
                          onClick={() => removeFromCart(item.product.id)}
                          className="hover-glow"
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>

                      <Group gap="xs" wrap="nowrap">
                        <Badge size="sm" variant="light" color="green">
                          CBD {item.product.cbdContent}%
                        </Badge>
                        {item.product.featured && (
                          <Badge
                            size="sm"
                            variant="gradient"
                            gradient={{ from: 'orange', to: 'red' }}
                            leftSection={<IconSparkles size={12} />}
                          >
                            Top
                          </Badge>
                        )}
                      </Group>

                      <Group justify="space-between" align="center">
                        <NumberInput
                          value={item.quantity}
                          onChange={(value) =>
                            updateQuantity(item.product.id, Number(value))
                          }
                          min={1}
                          max={item.product.stock}
                          size="sm"
                          style={{ width: 90 }}
                        />
                        <Text fw={700} size="lg" c="greenCBD">
                          {(item.product.price * item.quantity).toFixed(2)} €
                        </Text>
                      </Group>
                    </Stack>
                  </Group>
                </Box>
              </motion.div>
            ))}
          </AnimatePresence>
        </Stack>

        {/* Récapitulatif et actions */}
        <Stack gap="md">
          <Divider />

          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Sous-total
              </Text>
              <Text fw={500}>{total.toFixed(2)} €</Text>
            </Group>

            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                Livraison
              </Text>
              {shippingCost === 0 ? (
                <Badge variant="light" color="green" leftSection={<IconSparkles size={12} />}>
                  Gratuite
                </Badge>
              ) : (
                <Text fw={500}>{shippingCost.toFixed(2)} €</Text>
              )}
            </Group>
          </Stack>

          <Divider />

          <Group justify="space-between">
            <Text fw={700} size="xl">
              Total
            </Text>
            <motion.div
              key={finalTotal}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Text fw={900} size="xl" c="greenCBD">
                {finalTotal.toFixed(2)} €
              </Text>
            </motion.div>
          </Group>

          <LoadingButton
            component={Link}
            href="/checkout"
            fullWidth
            size="lg"
            onClick={onClose}
            className="hover-glow"
            gradient={{ from: 'greenCBD', to: 'teal' }}
            variant="gradient"
          >
            Commander maintenant
          </LoadingButton>
          <LoadingButton
            component={Link}
            href="/panier"
            fullWidth
            size="md"
            variant="light"
            onClick={onClose}
          >
            Voir le panier complet
          </LoadingButton>
        </Stack>
      </Stack>
    </Drawer>
  );
}
