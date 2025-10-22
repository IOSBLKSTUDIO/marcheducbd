'use client';

import { useEffect, useState } from 'react';
import { Card, Stack, Text, Badge, Group, Box, Table } from '@mantine/core';
import { IconDiscount, IconCheck, IconSparkles } from '@tabler/icons-react';
import {
  getDiscountTiersForProduct,
  calculateDiscountedPrice,
} from '@/lib/services/quantity-discounts.service';
import { motion, AnimatePresence } from 'framer-motion';

interface QuantityDiscountsDisplayProps {
  productId: string;
  category: string;
  basePrice: number;
  currentQuantity: number;
}

export function QuantityDiscountsDisplay({
  productId,
  category,
  basePrice,
  currentQuantity,
}: QuantityDiscountsDisplayProps) {
  const [discountTiers, setDiscountTiers] = useState<
    Array<{
      quantity: number;
      discountPercentage: number;
      pricePerUnit: number;
      totalPrice: number;
      savings: number;
    }>
  >([]);
  const [currentDiscount, setCurrentDiscount] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDiscounts = async () => {
      try {
        setLoading(true);
        const tiers = await getDiscountTiersForProduct(productId, category, basePrice);
        setDiscountTiers(tiers);

        // Calculer la remise actuelle
        const discount = await calculateDiscountedPrice(
          productId,
          category,
          basePrice,
          currentQuantity
        );
        setCurrentDiscount(discount);
      } catch (error) {
        console.error('Error loading discounts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDiscounts();
  }, [productId, category, basePrice, currentQuantity]);

  if (loading || discountTiers.length === 0) {
    return null;
  }

  // Trouver le prochain palier à atteindre
  const nextTier = discountTiers.find((tier) => tier.quantity > currentQuantity);
  const currentTier = [...discountTiers]
    .reverse()
    .find((tier) => tier.quantity <= currentQuantity);

  return (
    <Card withBorder padding="md" style={{ background: 'linear-gradient(135deg, #e7f9f0, #f8fffe)' }}>
      <Stack gap="md">
        {/* Header */}
        <Group gap="xs">
          <IconDiscount size={20} color="var(--mantine-color-greenCBD-6)" />
          <Text fw={600} size="md" c="greenCBD">
            Remises sur quantité
          </Text>
          {currentDiscount && (
            <Badge variant="filled" color="green" leftSection={<IconSparkles size={12} />}>
              Économisez {currentDiscount.savings.toFixed(2)} €
            </Badge>
          )}
        </Group>

        {/* Current Discount Alert */}
        <AnimatePresence>
          {currentDiscount && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Box
                p="sm"
                style={{
                  background: 'var(--mantine-color-green-1)',
                  borderRadius: 'var(--mantine-radius-sm)',
                  border: '1px solid var(--mantine-color-green-3)',
                }}
              >
                <Group gap="xs">
                  <IconCheck size={16} color="var(--mantine-color-green-7)" />
                  <Text size="sm" c="green.7" fw={500}>
                    Remise active : -{currentDiscount.applicableTier.discountPercentage}% soit{' '}
                    {currentDiscount.discountedPrice.toFixed(2)} €/unité
                  </Text>
                </Group>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Next Tier Alert */}
        {nextTier && (
          <Box
            p="sm"
            style={{
              background: 'var(--mantine-color-orange-0)',
              borderRadius: 'var(--mantine-radius-sm)',
              border: '1px solid var(--mantine-color-orange-2)',
            }}
          >
            <Text size="sm" c="orange.7" fw={500}>
              Achetez {nextTier.quantity - currentQuantity} de plus pour obtenir -
              {nextTier.discountPercentage}% !
            </Text>
          </Box>
        )}

        {/* Tiers Table */}
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Quantité</Table.Th>
              <Table.Th>Remise</Table.Th>
              <Table.Th ta="right">Prix/unité</Table.Th>
              <Table.Th ta="right">Total</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {discountTiers.map((tier, index) => {
              const isActive =
                currentTier && currentTier.quantity === tier.quantity;
              const isNext = nextTier && nextTier.quantity === tier.quantity;

              return (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  style={{
                    background: isActive
                      ? 'var(--mantine-color-green-0)'
                      : isNext
                        ? 'var(--mantine-color-orange-0)'
                        : undefined,
                    fontWeight: isActive || isNext ? 600 : undefined,
                  }}
                >
                  <Table.Td>
                    <Group gap="xs">
                      <Text size="sm">{tier.quantity}+</Text>
                      {isActive && (
                        <Badge size="xs" variant="filled" color="green">
                          Actuel
                        </Badge>
                      )}
                      {isNext && !isActive && (
                        <Badge size="xs" variant="light" color="orange">
                          Suivant
                        </Badge>
                      )}
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      variant="gradient"
                      gradient={{ from: 'green', to: 'teal' }}
                      size="sm"
                    >
                      -{tier.discountPercentage}%
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right">
                    <Stack gap={0}>
                      <Text size="sm" c={isActive ? 'green' : undefined}>
                        {tier.pricePerUnit.toFixed(2)} €
                      </Text>
                      {tier.discountPercentage > 0 && (
                        <Text
                          size="xs"
                          c="dimmed"
                          style={{ textDecoration: 'line-through' }}
                        >
                          {basePrice.toFixed(2)} €
                        </Text>
                      )}
                    </Stack>
                  </Table.Td>
                  <Table.Td ta="right">
                    <Stack gap={0}>
                      <Text size="sm" fw={600} c={isActive ? 'green' : undefined}>
                        {tier.totalPrice.toFixed(2)} €
                      </Text>
                      {tier.savings > 0 && (
                        <Text size="xs" c="green" fw={500}>
                          Économie : {tier.savings.toFixed(2)} €
                        </Text>
                      )}
                    </Stack>
                  </Table.Td>
                </motion.tr>
              );
            })}
          </Table.Tbody>
        </Table>

        <Text size="xs" c="dimmed" ta="center">
          Plus vous achetez, plus vous économisez !
        </Text>
      </Stack>
    </Card>
  );
}
