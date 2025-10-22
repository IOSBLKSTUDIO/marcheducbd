'use client';

import { Card, Group, Text, Badge, Stack, Progress, Skeleton, Box } from '@mantine/core';
import { IconCoin, IconGift, IconTrophy } from '@tabler/icons-react';
import { useLoyalty } from '@/lib/hooks/useLoyalty';
import { pointsToEuro, LOYALTY_TIERS } from '@/lib/services/loyalty.service';
import { motion } from 'framer-motion';

interface LoyaltyPointsWidgetProps {
  compact?: boolean;
}

export function LoyaltyPointsWidget({ compact = false }: LoyaltyPointsWidgetProps) {
  const { loyaltyData, loading } = useLoyalty();

  if (loading) {
    return (
      <Card padding="md" radius="md" withBorder>
        <Stack gap="sm">
          <Skeleton height={24} width="60%" />
          <Skeleton height={20} width="80%" />
          <Skeleton height={8} />
        </Stack>
      </Card>
    );
  }

  if (!loyaltyData) {
    return null;
  }

  const tierConfig = LOYALTY_TIERS[loyaltyData.tier];
  const progressPercentage = loyaltyData.nextTier
    ? ((loyaltyData.totalEarned - tierConfig.minPoints) /
        (LOYALTY_TIERS[loyaltyData.nextTier].minPoints - tierConfig.minPoints)) *
      100
    : 100;

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Card
        padding={compact ? 'sm' : 'md'}
        radius="md"
        withBorder
        style={{
          background: `linear-gradient(135deg, ${tierConfig.color}15, white)`,
          borderColor: tierConfig.color,
        }}
      >
        <Stack gap={compact ? 'xs' : 'sm'}>
          {/* Header */}
          <Group justify="space-between" align="center">
            <Group gap="xs">
              <IconTrophy size={compact ? 20 : 24} style={{ color: tierConfig.color }} />
              <div>
                <Text size={compact ? 'sm' : 'md'} fw={700}>
                  {loyaltyData.points} points
                </Text>
                {!compact && (
                  <Text size="xs" c="dimmed">
                    ≈ {pointsToEuro(loyaltyData.points).toFixed(2)} € de réduction
                  </Text>
                )}
              </div>
            </Group>

            <Badge
              variant="filled"
              color={tierConfig.color}
              size={compact ? 'sm' : 'md'}
              leftSection={<Text size="md">{tierConfig.icon}</Text>}
            >
              {tierConfig.name}
            </Badge>
          </Group>

          {!compact && (
            <>
              {/* Progress to next tier */}
              {loyaltyData.nextTier && (
                <Box>
                  <Group justify="space-between" mb={4}>
                    <Text size="xs" c="dimmed">
                      Progression vers {LOYALTY_TIERS[loyaltyData.nextTier].name}
                    </Text>
                    <Text size="xs" fw={600}>
                      {Math.round(progressPercentage)}%
                    </Text>
                  </Group>
                  <Progress value={progressPercentage} color={tierConfig.color} size="sm" />
                  <Text size="xs" c="dimmed" mt={4}>
                    Encore {loyaltyData.pointsToNextTier} points pour passer au niveau supérieur
                  </Text>
                </Box>
              )}

              {!loyaltyData.nextTier && (
                <Group gap="xs">
                  <IconGift size={16} color="var(--mantine-color-green-6)" />
                  <Text size="xs" c="green" fw={600}>
                    Niveau maximum atteint ! 🎉
                  </Text>
                </Group>
              )}

              {/* Benefits preview */}
              <Box
                p="xs"
                style={{
                  background: 'var(--mantine-color-gray-0)',
                  borderRadius: 'var(--mantine-radius-sm)',
                }}
              >
                <Text size="xs" fw={600} mb={4}>
                  Vos avantages actuels :
                </Text>
                <Stack gap={2}>
                  {tierConfig.benefits.slice(0, 2).map((benefit, idx) => (
                    <Group key={idx} gap={4}>
                      <IconCoin size={12} style={{ color: tierConfig.color }} />
                      <Text size="xs" lineClamp={1}>
                        {benefit}
                      </Text>
                    </Group>
                  ))}
                  {tierConfig.benefits.length > 2 && (
                    <Text size="xs" c="dimmed" fs="italic">
                      +{tierConfig.benefits.length - 2} autres avantages
                    </Text>
                  )}
                </Stack>
              </Box>
            </>
          )}
        </Stack>
      </Card>
    </motion.div>
  );
}
