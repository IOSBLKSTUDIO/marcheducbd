'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, Image, Text, Badge, Group, Stack, Box, Divider, Tooltip } from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconShoppingCart,
  IconSparkles,
  IconPackage,
  IconDiscount,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { type Bundle, type BundleWithDetails, getBundle } from '@/lib/services/bundles.service';
import { useCart } from '@/lib/CartContext';
import { notifications } from '@mantine/notifications';

interface BundleCardProps {
  bundle: Bundle;
}

export function BundleCard({ bundle }: BundleCardProps) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [bundleDetails, setBundleDetails] = useState<BundleWithDetails | null>(null);
  const [loading, setLoading] = useState(false);

  // Charger les détails du bundle pour avoir les infos produits
  useEffect(() => {
    const loadBundleDetails = async () => {
      if (bundle.id) {
        const details = await getBundle(bundle.id);
        setBundleDetails(details);
      }
    };
    loadBundleDetails();
  }, [bundle.id]);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!bundleDetails || !bundleDetails.productsDetails) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les détails du pack',
        color: 'red',
      });
      return;
    }

    setLoading(true);
    try {
      // Ajouter chaque produit du bundle au panier avec sa quantité
      bundleDetails.productsDetails.forEach((item) => {
        if (item.product) {
          for (let i = 0; i < item.quantity; i++) {
            addToCart(item.product);
          }
        }
      });

      setIsAdded(true);
      notifications.show({
        title: 'Pack ajouté au panier',
        message: `Le pack "${bundle.name}" a été ajouté à votre panier`,
        color: 'green',
        icon: <IconPackage size={20} />,
      });

      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible d\'ajouter le pack au panier',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const isAvailable = bundle.isActive;
  const hasSavings = bundle.savingsPercentage && bundle.savingsPercentage > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -8 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        className="glass-card"
        radius="lg"
        style={{
          height: '100%',
          position: 'relative',
          overflow: 'hidden',
          border: bundle.featured ? '2px solid transparent' : undefined,
          backgroundImage: bundle.featured
            ? 'linear-gradient(white, white), linear-gradient(135deg, #26b872, #8057be)'
            : undefined,
          backgroundOrigin: bundle.featured ? 'border-box' : undefined,
          backgroundClip: bundle.featured ? 'padding-box, border-box' : undefined,
          transition: 'all 0.3s ease',
          boxShadow: isHovered
            ? '0 20px 40px rgba(38, 184, 114, 0.2), 0 0 20px rgba(38, 184, 114, 0.1)'
            : '0 4px 12px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* Effet de brillance au survol */}
        {isHovered && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: '200%', opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5 }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '50%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
              transform: 'skewX(-20deg)',
              zIndex: 1,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Top Badges */}
        <Box style={{ position: 'absolute', top: 12, left: 12, zIndex: 2 }}>
          <Stack gap="xs">
            {bundle.featured && (
              <Badge
                variant="gradient"
                gradient={{ from: 'orange', to: 'red' }}
                leftSection={<IconPackage size={12} />}
                className="pulse-glow"
              >
                Pack vedette
              </Badge>
            )}
            {hasSavings && (
              <Badge
                variant="gradient"
                gradient={{ from: 'green', to: 'teal' }}
                leftSection={<IconDiscount size={12} />}
                className="shake"
              >
                -{bundle.savingsPercentage}%
              </Badge>
            )}
          </Stack>
        </Box>

        {/* Package Icon */}
        <Box style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
          <Tooltip label="Pack de produits" position="left">
            <Box
              style={{
                background: 'rgba(38, 184, 114, 0.2)',
                borderRadius: '50%',
                padding: '8px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <IconPackage size={24} color="#26b872" />
            </Box>
          </Tooltip>
        </Box>

        {/* Image */}
        <Card.Section>
          <Link href={`/packs/${bundle.slug || bundle.id}`}>
            <Box
              style={{
                width: '100%',
                height: 200,
                position: 'relative',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              {bundle.image ? (
                <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.4 }}>
                  <Image
                    src={bundle.image}
                    alt={bundle.name}
                    fit="cover"
                    h={200}
                    fallbackSrc="https://placehold.co/400x400?text=Pack"
                  />
                </motion.div>
              ) : (
                <Box
                  style={{
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg, #e7f9f0, #d0f0e0)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconPackage size={64} color="#26b872" stroke={1} />
                </Box>
              )}

              {/* Quick view overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
                  padding: '20px 16px 16px',
                }}
              >
                <Text size="sm" c="white" fw={500}>
                  Voir le pack →
                </Text>
              </motion.div>
            </Box>
          </Link>
        </Card.Section>

        {/* Content */}
        <Stack gap="xs" mt="sm" p="sm">
          <Link
            href={`/packs/${bundle.slug || bundle.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Text fw={700} size="md" lineClamp={2} className="hover-glow">
              {bundle.name}
            </Text>
          </Link>

          <Text size="xs" c="dimmed" lineClamp={3}>
            {bundle.description}
          </Text>

          {/* Included Products Count */}
          <Group gap="xs" mt="xs">
            <Badge
              variant="light"
              color="greenCBD"
              leftSection={<IconSparkles size={12} />}
            >
              {bundle.items.length} produits inclus
            </Badge>
          </Group>

          <Divider my="xs" />

          {/* Price Section */}
          <Stack gap={4}>
            {bundle.regularPrice && bundle.regularPrice > bundle.bundlePrice && (
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Prix normal
                </Text>
                <Text size="sm" c="dimmed" style={{ textDecoration: 'line-through' }}>
                  {bundle.regularPrice.toFixed(2)} €
                </Text>
              </Group>
            )}

            <Group justify="space-between" align="center">
              <div>
                <Text size="xs" c="dimmed">
                  Prix du pack
                </Text>
                <Text size="xl" fw={900} c="greenCBD">
                  {bundle.bundlePrice.toFixed(2)} €
                </Text>
              </div>

              {bundle.savings && bundle.savings > 0 && (
                <Badge
                  variant="filled"
                  color="green"
                  size="lg"
                  leftSection={<IconDiscount size={14} />}
                >
                  Économisez {bundle.savings.toFixed(2)} €
                </Badge>
              )}
            </Group>
          </Stack>

          {/* Add to Cart */}
          <motion.div
            animate={isAdded ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 0.3 }}
            style={{ marginTop: 'auto', paddingTop: '0.5rem' }}
          >
            <LoadingButton
              fullWidth
              leftSection={<IconShoppingCart size={18} />}
              onClick={handleAddToCart}
              disabled={!isAvailable}
              loading={loading}
              className={isAdded ? 'bounce-in' : 'hover-glow'}
              variant={isAdded ? 'filled' : 'gradient'}
              gradient={{ from: 'greenCBD', to: 'teal' }}
              color={isAdded ? 'green' : undefined}
              size="md"
            >
              {!isAvailable
                ? 'Indisponible'
                : isAdded
                  ? '✓ Ajouté au panier'
                  : 'Ajouter le pack'}
            </LoadingButton>
          </motion.div>
        </Stack>
      </Card>
    </motion.div>
  );
}
