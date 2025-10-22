'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, Image, Text, Badge, Group, Stack, Rating, Box, Progress, Tooltip } from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconShoppingCart,
  IconSparkles,
  IconFlame,
  IconEye,
  IconHeart,
  IconHeartFilled,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { Product } from '@/types';
import { useCart } from '@/lib/CartContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [viewers, setViewers] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  // FOMO: Simulate viewers (random between 1-8) - côté client uniquement
  useEffect(() => {
    // Initialiser seulement côté client pour éviter l'erreur d'hydratation
    setViewers(Math.floor(Math.random() * 8) + 1);

    const interval = setInterval(() => {
      setViewers((prev) => Math.max(1, (prev || 1) + (Math.random() > 0.5 ? 1 : -1)));
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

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

  const isLowStock = product.stock <= 5 && product.stock > 0;
  const isOutOfStock = product.stock === 0;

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
          border: product.featured ? '2px solid transparent' : undefined,
          backgroundImage: product.featured
            ? 'linear-gradient(white, white), linear-gradient(135deg, #26b872, #8057be)'
            : undefined,
          backgroundOrigin: product.featured ? 'border-box' : undefined,
          backgroundClip: product.featured ? 'padding-box, border-box' : undefined,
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
              {product.featured && (
                <Badge
                  variant="gradient"
                  gradient={{ from: 'orange', to: 'red' }}
                  leftSection={<IconFlame size={12} />}
                  className="pulse-glow badge-hot"
                >
                  Top vente
                </Badge>
              )}
              {isLowStock && (
                <Badge
                  variant="filled"
                  color="red"
                  style={{
                    animation: 'pulse 2s ease-in-out infinite',
                    fontWeight: 700
                  }}
                >
                  🔥 Dernières pièces !
                </Badge>
              )}
            </Stack>
          </Box>

          {/* Favorite & Viewers */}
          <Box style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
            <Stack gap="xs" align="flex-end">
              <Tooltip label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} position="left">
                <motion.div whileTap={{ scale: 0.8 }}>
                  <Box
                    onClick={handleFavoriteClick}
                    style={{
                      cursor: 'pointer',
                      background: 'rgba(255, 255, 255, 0.9)',
                      borderRadius: '50%',
                      padding: '8px',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    {isFavorite ? (
                      <IconHeartFilled size={20} color="#ff6b6b" />
                    ) : (
                      <IconHeart size={20} color="#868e96" />
                    )}
                  </Box>
                </motion.div>
              </Tooltip>

              {viewers !== null && viewers > 0 && (
                <Badge
                  variant="filled"
                  color="dark"
                  leftSection={<IconEye size={12} />}
                  style={{ opacity: 0.8 }}
                >
                  {viewers}
                </Badge>
              )}
            </Stack>
          </Box>

          {/* Image */}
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
                  <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.4 }}>
                    <Image
                      src={product.image}
                      alt={product.name}
                      fit="cover"
                      h={180}
                      fallbackSrc="https://placehold.co/400x400?text=Image"
                    />
                  </motion.div>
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
                    <Text size="lg" fw={500} c="dimmed" ta="center" px="md">
                      {product.name}
                    </Text>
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
                    Voir les détails →
                  </Text>
                </motion.div>
              </Box>
            </Link>
          </Card.Section>

          {/* Content */}
          <Stack gap="xs" mt="sm" p="sm">
            <Group justify="space-between" align="flex-start">
              <div style={{ flex: 1 }}>
                <Link
                  href={`/produits/${product.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <Text fw={700} size="md" lineClamp={2} className="hover-glow">
                    {product.name}
                  </Text>
                </Link>
                <Badge color="greenCBD" variant="light" size="xs" mt={4}>
                  {getCategoryLabel(product.category)}
                </Badge>
              </div>
            </Group>

            <Text size="xs" c="dimmed" lineClamp={2}>
              {product.description}
            </Text>

            {/* CBD/THC Info */}
            <Group gap="xs">
              <Badge
                variant="gradient"
                gradient={{ from: 'green', to: 'teal' }}
                size="sm"
                leftSection={<IconSparkles size={12} />}
              >
                CBD {product.cbdContent}%
              </Badge>
              <Badge color="gray" variant="dot" size="sm">
                THC {'<'}{product.thcContent}%
              </Badge>
            </Group>

            {/* Rating */}
            {product.rating && product.rating > 0 && (
              <Group gap="xs">
                <Rating value={product.rating} fractions={2} readOnly size="sm" />
                <Text size="xs" c="dimmed">
                  ({product.reviews} avis)
                </Text>
              </Group>
            )}

            {/* Stock indicator */}
            {!isOutOfStock && (
              <Group gap="xs">
                {isLowStock ? (
                  <Badge
                    variant="filled"
                    color="orange"
                    size="sm"
                    className="pulse-glow"
                    style={{ animation: 'pulse 2s infinite' }}
                  >
                    ⚠️ Plus que {product.stock} en stock !
                  </Badge>
                ) : (
                  <Badge variant="light" color="green" size="sm">
                    ✓ En stock
                  </Badge>
                )}
              </Group>
            )}

            {/* Price & Add to Cart */}
            <Group justify="space-between" align="center" mt="auto" pt="sm">
              <div>
                <Text size="xs" c="dimmed" style={{ textDecoration: 'line-through' }}>
                  {(product.price * 1.2).toFixed(2)} €
                </Text>
                <Text size="lg" fw={900} c="greenCBD">
                  {product.price.toFixed(2)} €
                </Text>
              </div>

              <motion.div
                animate={isAdded ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                <LoadingButton
                  leftSection={<IconShoppingCart size={16} />}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={isAdded ? 'bounce-in' : 'hover-glow'}
                  variant={isAdded ? 'filled' : 'gradient'}
                  gradient={{ from: 'greenCBD', to: 'teal' }}
                  color={isAdded ? 'green' : undefined}
                  size="sm"
                >
                  {isOutOfStock ? 'Rupture' : isAdded ? '✓ Ajouté' : 'Ajouter'}
                </LoadingButton>
              </motion.div>
            </Group>
          </Stack>
        </Card>
    </motion.div>
  );
}

