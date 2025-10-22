'use client';

import { Card, Grid, Stack, Text, Badge, List, Group, Box, Progress, ThemeIcon } from '@mantine/core';
import { IconCheck, IconLock } from '@tabler/icons-react';
import { LOYALTY_TIERS } from '@/lib/services/loyalty.service';
import type { LoyaltyTier } from '@/types';
import { motion } from 'framer-motion';

interface LoyaltyTiersDisplayProps {
  currentTier?: LoyaltyTier;
  totalPointsEarned?: number;
  compact?: boolean;
}

export function LoyaltyTiersDisplay({
  currentTier = 'nouveau',
  totalPointsEarned = 0,
  compact = false,
}: LoyaltyTiersDisplayProps) {
  const tierOrder: LoyaltyTier[] = ['nouveau', 'bronze', 'silver', 'gold', 'platinum'];

  const getTierStatus = (tier: LoyaltyTier): 'unlocked' | 'current' | 'locked' => {
    const currentIndex = tierOrder.indexOf(currentTier);
    const tierIndex = tierOrder.indexOf(tier);

    if (tierIndex < currentIndex) return 'unlocked';
    if (tierIndex === currentIndex) return 'current';
    return 'locked';
  };

  const getTierProgress = (tier: LoyaltyTier): number => {
    const tierConfig = LOYALTY_TIERS[tier];
    const nextTier = tierOrder[tierOrder.indexOf(tier) + 1];

    if (!nextTier) return 100; // Niveau max

    const nextTierConfig = LOYALTY_TIERS[nextTier];
    const range = nextTierConfig.minPoints - tierConfig.minPoints;
    const progress = totalPointsEarned - tierConfig.minPoints;

    return Math.min(Math.max((progress / range) * 100, 0), 100);
  };

  return (
    <Grid gutter="md">
      {tierOrder.map((tier, index) => {
        const tierConfig = LOYALTY_TIERS[tier];
        const status = getTierStatus(tier);
        const progress = status === 'current' ? getTierProgress(tier) : status === 'unlocked' ? 100 : 0;

        return (
          <Grid.Col key={tier} span={{ base: 12, sm: 6, md: compact ? 6 : 4 }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                padding="lg"
                radius="md"
                withBorder
                style={{
                  borderColor: status === 'current' ? tierConfig.color : undefined,
                  borderWidth: status === 'current' ? 2 : 1,
                  background: status === 'current' ? `${tierConfig.color}0F` : status === 'locked' ? 'var(--mantine-color-gray-0)' : 'white',
                  position: 'relative',
                  height: '100%',
                  opacity: status === 'locked' ? 0.6 : 1,
                }}
              >
                <Stack gap="md">
                  {/* Header */}
                  <Group justify="space-between" align="center">
                    <Group gap="xs">
                      <Text size="32px">{tierConfig.icon}</Text>
                      <div>
                        <Text fw={700} size="lg">
                          {tierConfig.name}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {tierConfig.minPoints} {tierConfig.maxPoints ? `- ${tierConfig.maxPoints}` : '+'} points
                        </Text>
                      </div>
                    </Group>

                    {status === 'current' && (
                      <Badge variant="filled" color={tierConfig.color} size="sm">
                        Actuel
                      </Badge>
                    )}

                    {status === 'unlocked' && tier !== currentTier && (
                      <ThemeIcon color="green" variant="light" size="sm">
                        <IconCheck size={14} />
                      </ThemeIcon>
                    )}

                    {status === 'locked' && (
                      <ThemeIcon color="gray" variant="light" size="sm">
                        <IconLock size={14} />
                      </ThemeIcon>
                    )}
                  </Group>

                  {/* Progress bar for current tier */}
                  {status === 'current' && !compact && (
                    <Box>
                      <Group justify="space-between" mb={4}>
                        <Text size="xs" c="dimmed">
                          Progression
                        </Text>
                        <Text size="xs" fw={600}>
                          {Math.round(progress)}%
                        </Text>
                      </Group>
                      <Progress value={progress} color={tierConfig.color} size="sm" />
                    </Box>
                  )}

                  {/* Benefits */}
                  {!compact && (
                    <div>
                      <Text size="sm" fw={600} mb="xs">
                        Avantages
                      </Text>
                      <List
                        size="xs"
                        spacing="xs"
                        icon={
                          <ThemeIcon
                            color={status === 'locked' ? 'gray' : tierConfig.color}
                            size={16}
                            radius="xl"
                            variant="light"
                          >
                            <IconCheck size={10} />
                          </ThemeIcon>
                        }
                      >
                        {tierConfig.benefits.map((benefit, idx) => (
                          <List.Item key={idx}>
                            <Text size="xs" c={status === 'locked' ? 'dimmed' : undefined}>
                              {benefit}
                            </Text>
                          </List.Item>
                        ))}
                      </List>
                    </div>
                  )}

                  {compact && (
                    <Text size="xs" c="dimmed" lineClamp={2}>
                      {tierConfig.benefits.slice(0, 2).join(' • ')}
                    </Text>
                  )}
                </Stack>
              </Card>
            </motion.div>
          </Grid.Col>
        );
      })}
    </Grid>
  );
}
