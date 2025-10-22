'use client';

import { useMemo, useEffect, useState } from 'react';
import { Progress, Text, Group, Box, Badge } from '@mantine/core';
import { IconTruck, IconSparkles } from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useCart } from '@/lib/CartContext';

const FREE_SHIPPING_THRESHOLD = 50;

export function FreeShippingProgress() {
  const { total } = useCart();
  const [showConfetti, setShowConfetti] = useState(false);
  const [wasCompleted, setWasCompleted] = useState(false);

  const progress = useMemo(() => {
    return Math.min((total / FREE_SHIPPING_THRESHOLD) * 100, 100);
  }, [total]);

  const remaining = useMemo(() => {
    return Math.max(FREE_SHIPPING_THRESHOLD - total, 0);
  }, [total]);

  const isCompleted = progress >= 100;

  // Trigger confetti when reaching free shipping
  useEffect(() => {
    if (isCompleted && !wasCompleted) {
      setShowConfetti(true);
      setWasCompleted(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else if (!isCompleted && wasCompleted) {
      setWasCompleted(false);
    }
  }, [isCompleted, wasCompleted]);

  // Don't show if cart is empty
  if (total === 0) return null;

  return (
    <>
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
      )}

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box
          style={{
            background: isCompleted
              ? 'linear-gradient(135deg, #26b872 0%, #3fc384 100%)'
              : 'linear-gradient(135deg, #e7f9f0 0%, #d0f0e0 100%)',
            padding: '12px 16px',
            borderRadius: '12px',
            border: isCompleted ? 'none' : '1px solid #d0f0e0',
            boxShadow: isCompleted
              ? '0 4px 20px rgba(38, 184, 114, 0.3)'
              : '0 2px 8px rgba(0, 0, 0, 0.05)',
            transition: 'all 0.3s ease',
          }}
        >
          <Group gap="xs" mb={8}>
            <motion.div
              animate={isCompleted ? { rotate: [0, -10, 10, -10, 0] } : {}}
              transition={{ duration: 0.5, repeat: isCompleted ? Infinity : 0, repeatDelay: 3 }}
            >
              <IconTruck
                size={20}
                color={isCompleted ? 'white' : '#26b872'}
                style={{ flexShrink: 0 }}
              />
            </motion.div>

            <AnimatePresence mode="wait">
              {isCompleted ? (
                <motion.div
                  key="completed"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  style={{ flex: 1 }}
                >
                  <Group gap="xs">
                    <Text size="sm" fw={600} c="white">
                      Livraison gratuite débloquée !
                    </Text>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <IconSparkles size={16} color="white" />
                    </motion.div>
                  </Group>
                </motion.div>
              ) : (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  style={{ flex: 1 }}
                >
                  <Text size="sm" fw={500} c="#007842">
                    Plus que{' '}
                    <Text span fw={700} c="greenCBD">
                      {remaining.toFixed(2)} €
                    </Text>{' '}
                    pour la livraison gratuite
                  </Text>
                </motion.div>
              )}
            </AnimatePresence>

            {isCompleted && (
              <Badge
                variant="white"
                size="sm"
                leftSection={<IconSparkles size={12} />}
                className="bounce-in"
              >
                -5,90€
              </Badge>
            )}
          </Group>

          <Progress
            value={progress}
            size="sm"
            radius="xl"
            color={isCompleted ? 'white' : 'greenCBD'}
            style={{
              background: isCompleted ? 'rgba(255, 255, 255, 0.3)' : '#c8e6d7',
            }}
            animated={!isCompleted}
          />
        </Box>
      </motion.div>
    </>
  );
}
