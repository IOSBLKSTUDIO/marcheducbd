'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  Stack,
  Box,
  Group,
  Badge,
  Image,
  ActionIcon,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconLeaf,
  IconShield,
  IconTruck,
  IconArrowRight,
  IconStarFilled,
  IconClock,
  IconPackage,
  IconChevronLeft,
  IconChevronRight,
  IconShoppingCart,
} from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '@/types';
import { useCart } from '@/lib/CartContext';

interface HeroSliderProps {
  products: Product[];
}

export function HeroSlider({ products }: HeroSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const { addToCart } = useCart();

  // Auto-slide every 6 seconds
  useEffect(() => {
    if (products.length === 0) return;

    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % Math.min(products.length, 5));
    }, 6000);

    return () => clearInterval(timer);
  }, [products.length]);

  const handlePrevious = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + Math.min(products.length, 5)) % Math.min(products.length, 5));
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % Math.min(products.length, 5));
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addToCart(product);
  };

  if (products.length === 0) {
    // Default Hero without products
    return (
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
          <Stack gap="lg" maw={680}>
            <Group gap="xs">
              <Badge
                variant="filled"
                color="orange"
                size="lg"
                leftSection={<IconClock size={14} />}
                style={{
                  background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
                  animation: 'pulse 2s infinite',
                }}
              >
                Offre limitée : -20% sur une sélection
              </Badge>
            </Group>

            <Box>
              <Title size={42} c="white" style={{ lineHeight: 1.15, fontWeight: 700 }}>
                Découvrez les bienfaits du CBD
              </Title>
            </Box>

            <Text size="md" c="white" opacity={0.92} style={{ lineHeight: 1.6 }}>
              Tous nos produits sont <strong>100% légaux en France</strong>, testés en
              laboratoire et respectent la réglementation européenne.
            </Text>
          </Stack>
        </Container>
      </Box>
    );
  }

  const displayProducts = products.slice(0, 5);
  const currentProduct = displayProducts[currentIndex];

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -1000 : 1000,
      opacity: 0,
    }),
  };

  return (
    <Box
      style={{
        background: 'var(--gradient-primary)',
        minHeight: '550px',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Navigation Arrows */}
      <ActionIcon
        size="xl"
        variant="white"
        onClick={handlePrevious}
        style={{
          position: 'absolute',
          left: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <IconChevronLeft size={24} />
      </ActionIcon>

      <ActionIcon
        size="xl"
        variant="white"
        onClick={handleNext}
        style={{
          position: 'absolute',
          right: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <IconChevronRight size={24} />
      </ActionIcon>

      {/* Slides */}
      <Container size="xl" py={60} style={{ width: '100%' }}>
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.4 },
            }}
          >
            <Group align="center" gap={60} wrap="nowrap" style={{ minHeight: 400 }}>
              {/* Left: Text Content */}
              <Stack gap="lg" style={{ flex: 1 }}>
                {/* Badge urgence */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Group gap="xs">
                    <Badge
                      variant="filled"
                      color="orange"
                      size="lg"
                      leftSection={<IconClock size={14} />}
                      style={{
                        background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
                        animation: 'pulse 2s infinite',
                      }}
                    >
                      Offre limitée : -20% sur une sélection
                    </Badge>
                    <Badge
                      variant="filled"
                      color="dark"
                      size="md"
                      leftSection={<IconPackage size={12} />}
                    >
                      Livraison 48h
                    </Badge>
                  </Group>
                </motion.div>

                {/* Titre avec social proof */}
                <Box>
                  <Title
                    size={46}
                    c="white"
                    style={{
                      lineHeight: 1.15,
                      fontWeight: 700,
                      letterSpacing: '-0.5px',
                    }}
                  >
                    {currentProduct.name}
                  </Title>
                  <Group gap={4} mt="sm">
                    <Group gap={2}>
                      {[...Array(5)].map((_, i) => (
                        <IconStarFilled key={i} size={16} color="#ffd700" />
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
                  {currentProduct.description}
                </Text>

                <Group gap="xs">
                  <Badge size="lg" variant="white" color="greenCBD">
                    {currentProduct.category}
                  </Badge>
                  <Badge size="lg" variant="white" color="blue">
                    CBD {currentProduct.cbdContent}%
                  </Badge>
                  {currentProduct.discount && currentProduct.discount > 0 && (
                    <Badge size="lg" variant="filled" color="red">
                      -{currentProduct.discount}% de réduction
                    </Badge>
                  )}
                </Group>

                {/* Trust badges inline */}
                <Group gap="lg" mt="xs">
                  <Group gap={6}>
                    <IconShield size={18} color="white" style={{ opacity: 0.9 }} />
                    <Text size="sm" c="white" fw={600}>
                      Paiement sécurisé
                    </Text>
                  </Group>
                  <Group gap={6}>
                    <IconTruck size={18} color="white" style={{ opacity: 0.9 }} />
                    <Text size="sm" c="white" fw={600}>
                      Livraison gratuite dès 50€
                    </Text>
                  </Group>
                  <Group gap={6}>
                    <IconLeaf size={18} color="white" style={{ opacity: 0.9 }} />
                    <Text size="sm" c="white" fw={600}>
                      100% Bio
                    </Text>
                  </Group>
                </Group>

                {/* CTA et prix */}
                <Group gap="md" mt="md" align="center">
                  <Box>
                    {currentProduct.discount && currentProduct.discount > 0 ? (
                      <Group gap="sm" align="baseline">
                        <Text size="42px" fw={900} c="white" lh={1}>
                          {(
                            currentProduct.price *
                            (1 - currentProduct.discount / 100)
                          ).toFixed(2)}
                          €
                        </Text>
                        <Text size="lg" td="line-through" c="white" opacity={0.6}>
                          {currentProduct.price.toFixed(2)}€
                        </Text>
                      </Group>
                    ) : (
                      <Text size="42px" fw={900} c="white" lh={1}>
                        {currentProduct.price.toFixed(2)}€
                      </Text>
                    )}
                  </Box>
                </Group>

                <Group gap="sm" mt="sm">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <LoadingButton
                      size="xl"
                      variant="white"
                      color="greenCBD"
                      leftSection={<IconShoppingCart size={20} />}
                      onClick={(e) => handleAddToCart(e, currentProduct)}
                      style={{
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                        height: '56px',
                        fontSize: '16px',
                      }}
                    >
                      Ajouter au panier
                    </LoadingButton>
                  </motion.div>
                  <LoadingButton
                    component={Link}
                    href="/produits"
                    size="xl"
                    variant="outline"
                    color="white"
                    rightSection={<IconArrowRight size={20} />}
                    style={{ height: '56px' }}
                  >
                    Voir tous les produits
                  </LoadingButton>
                </Group>

                {/* Mini social proof */}
                <Text size="xs" c="white" opacity={0.7} mt="xs">
                  ✓ Plus de 15 000 clients satisfaits • ✓ Expédition sous 24h • ✓ SAV réactif 7j/7
                </Text>
              </Stack>

              {/* Right: Product Image */}
              <Box
                visibleFrom="md"
                style={{
                  flex: '0 0 400px',
                  position: 'relative',
                }}
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '400px',
                  }}
                >
                  {/* Glow effect */}
                  <Box
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '120%',
                      height: '120%',
                      background:
                        'radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%)',
                      filter: 'blur(40px)',
                      zIndex: 0,
                    }}
                  />

                  {/* Product Card */}
                  <Box
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      background: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: 24,
                      padding: 24,
                      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {currentProduct.image ? (
                      <Box
                        style={{
                          flex: 1,
                          borderRadius: 16,
                          overflow: 'hidden',
                          background: 'var(--gradient-soft)',
                        }}
                      >
                        <Image
                          src={currentProduct.image}
                          alt={currentProduct.name}
                          fit="contain"
                          h="100%"
                        />
                      </Box>
                    ) : (
                      <Box
                        style={{
                          flex: 1,
                          borderRadius: 16,
                          background: 'var(--gradient-soft)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IconLeaf size={80} color="var(--mantine-color-greenCBD-6)" />
                      </Box>
                    )}

                    {/* Stock indicator */}
                    <Group justify="space-between" mt="md">
                      <Badge variant="light" color="green" size="lg">
                        En stock : {currentProduct.stock}
                      </Badge>
                      {currentProduct.organic && (
                        <Badge variant="light" color="greenCBD" size="lg">
                          🌿 Bio
                        </Badge>
                      )}
                    </Group>
                  </Box>
                </motion.div>
              </Box>
            </Group>
          </motion.div>
        </AnimatePresence>

        {/* Dots indicator */}
        <Group justify="center" gap={8} mt={40}>
          {displayProducts.map((_, index) => (
            <Box
              key={index}
              onClick={() => {
                setDirection(index > currentIndex ? 1 : -1);
                setCurrentIndex(index);
              }}
              style={{
                width: currentIndex === index ? 40 : 12,
                height: 12,
                borderRadius: 6,
                background: currentIndex === index ? 'white' : 'rgba(255, 255, 255, 0.4)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </Group>
      </Container>
    </Box>
  );
}
