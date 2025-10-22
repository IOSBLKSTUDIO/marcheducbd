'use client';

import { useState, useEffect } from 'react';
import { Box, Text, Badge, Group, Stack, ActionIcon, Card, Image } from '@mantine/core';
import { IconChevronLeft, IconChevronRight, IconShoppingCart, IconStar } from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Product } from '@/types';
import { useCart } from '@/lib/CartContext';

interface ProductCarouselProps {
  products: Product[];
  title: string;
  type: 'featured' | 'recent';
}

export function ProductCarousel({ products, title, type }: ProductCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const { addToCart } = useCart();

  // Génère une note stable basée sur l'ID du produit (évite l'hydratation mismatch)
  const getProductRating = (productId: string) => {
    const hash = productId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const rating = 7 + (hash % 3); // Génère 7, 8 ou 9
    return `4.${rating}/5`;
  };

  const getProductReviews = (productId: string) => {
    const hash = productId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const reviews = 50 + (hash % 200); // Génère entre 50 et 249
    return reviews;
  };

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (products.length === 0) return;

    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [products.length]);

  const handlePrevious = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % products.length);
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addToCart(product);
  };

  if (products.length === 0) return null;

  const currentProduct = products[currentIndex];

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.8,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.8,
    }),
  };

  return (
    <Box style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Header */}
      <Group justify="space-between" mb="md">
        <Group gap="xs">
          <Text size="sm" fw={700} c="white" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>
            {title}
          </Text>
          {type === 'featured' && (
            <Badge size="xs" variant="filled" color="yellow" style={{ background: '#ffd700', color: '#000' }}>
              ⭐ Populaire
            </Badge>
          )}
          {type === 'recent' && (
            <Badge size="xs" variant="filled" color="orange">
              🔥 Tendance
            </Badge>
          )}
        </Group>

        {/* Navigation */}
        <Group gap={4}>
          <ActionIcon
            variant="white"
            size="sm"
            onClick={handlePrevious}
            style={{ opacity: 0.9 }}
          >
            <IconChevronLeft size={16} />
          </ActionIcon>
          <ActionIcon
            variant="white"
            size="sm"
            onClick={handleNext}
            style={{ opacity: 0.9 }}
          >
            <IconChevronRight size={16} />
          </ActionIcon>
        </Group>
      </Group>

      {/* Carousel Container */}
      <Box style={{ position: 'relative', height: 140 }}>
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: 'spring', stiffness: 300, damping: 30 },
              opacity: { duration: 0.3 },
              scale: { duration: 0.3 },
            }}
            style={{ position: 'absolute', width: '100%' }}
          >
            <Card
              padding="md"
              radius="md"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              }}
            >
              <Group wrap="nowrap" gap="md">
                {/* Product Image */}
                <Box
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 12,
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'var(--gradient-soft)',
                    position: 'relative',
                  }}
                >
                  {currentProduct.image ? (
                    <Image
                      src={currentProduct.image}
                      alt={currentProduct.name}
                      fit="cover"
                      h={110}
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
                      <Text size="xs" c="dimmed">
                        CBD
                      </Text>
                    </Box>
                  )}

                  {/* Discount badge if applicable */}
                  {currentProduct.discount && currentProduct.discount > 0 && (
                    <Badge
                      size="sm"
                      variant="filled"
                      color="red"
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                      }}
                    >
                      -{currentProduct.discount}%
                    </Badge>
                  )}
                </Box>

                {/* Product Info */}
                <Stack gap={4} style={{ flex: 1 }}>
                  <Group gap="xs" wrap="nowrap">
                    <Badge size="xs" variant="light" color="green">
                      {currentProduct.category}
                    </Badge>
                    <Badge size="xs" variant="light" color="blue">
                      CBD {currentProduct.cbdContent}%
                    </Badge>
                  </Group>

                  <Text fw={700} size="md" lineClamp={1} c="dark">
                    {currentProduct.name}
                  </Text>

                  <Text size="xs" c="dimmed" lineClamp={2}>
                    {currentProduct.description}
                  </Text>

                  {/* Rating */}
                  {type === 'featured' && (
                    <Group gap={4}>
                      <IconStar size={12} fill="#ffd700" color="#ffd700" />
                      <Text size="xs" fw={600}>
                        {getProductRating(currentProduct.id)}
                      </Text>
                      <Text size="xs" c="dimmed">
                        ({getProductReviews(currentProduct.id)} avis)
                      </Text>
                    </Group>
                  )}

                  {/* Price and CTA */}
                  <Group justify="space-between" mt={4}>
                    <div>
                      {currentProduct.discount && currentProduct.discount > 0 ? (
                        <Group gap={6}>
                          <Text size="lg" fw={900} c="greenCBD">
                            {(
                              currentProduct.price *
                              (1 - currentProduct.discount / 100)
                            ).toFixed(2)}{' '}
                            €
                          </Text>
                          <Text size="xs" td="line-through" c="dimmed">
                            {currentProduct.price.toFixed(2)} €
                          </Text>
                        </Group>
                      ) : (
                        <Text size="lg" fw={900} c="greenCBD">
                          {currentProduct.price.toFixed(2)} €
                        </Text>
                      )}
                    </div>

                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <ActionIcon
                        size="lg"
                        variant="gradient"
                        gradient={{ from: 'greenCBD', to: 'teal' }}
                        onClick={(e) => handleAddToCart(e, currentProduct)}
                        style={{
                          boxShadow: '0 4px 12px rgba(38, 184, 114, 0.3)',
                        }}
                      >
                        <IconShoppingCart size={20} />
                      </ActionIcon>
                    </motion.div>
                  </Group>
                </Stack>
              </Group>
            </Card>
          </motion.div>
        </AnimatePresence>
      </Box>

      {/* Dots indicator */}
      <Group justify="center" gap={6} mt="md">
        {products.slice(0, Math.min(5, products.length)).map((_, index) => (
          <Box
            key={index}
            onClick={() => {
              setDirection(index > currentIndex ? 1 : -1);
              setCurrentIndex(index);
            }}
            style={{
              width: currentIndex === index ? 20 : 8,
              height: 8,
              borderRadius: 4,
              background: currentIndex === index ? 'white' : 'rgba(255, 255, 255, 0.4)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </Group>
    </Box>
  );
}
