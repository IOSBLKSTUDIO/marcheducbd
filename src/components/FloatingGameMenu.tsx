'use client';

import { useState } from 'react';
import { ActionIcon, Menu, Tooltip, Box } from '@mantine/core';
import {
  IconSparkles,
  IconGift,
  IconQuestionMark,
  IconPackage,
  IconX,
} from '@tabler/icons-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { WheelOfFortune } from './WheelOfFortune';
import { CBDQuiz } from './CBDQuiz';

export function FloatingGameMenu() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [wheelOpened, setWheelOpened] = useState(false);
  const [quizOpened, setQuizOpened] = useState(false);

  const menuItems = [
    {
      icon: <IconGift size={24} />,
      label: 'Roue de la chance',
      color: '#ff6b6b',
      onClick: () => {
        setIsOpen(false);
        setWheelOpened(true);
      },
    },
    {
      icon: <IconQuestionMark size={24} />,
      label: 'Quiz CBD',
      color: '#8057be',
      onClick: () => {
        setIsOpen(false);
        setQuizOpened(true);
      },
    },
    {
      icon: <IconPackage size={24} />,
      label: 'Créer mon pack',
      color: '#26b872',
      onClick: () => {
        setIsOpen(false);
        router.push('/pack');
      },
    },
  ];

  return (
    <>
      <Box
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
        }}
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                bottom: 80,
                right: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              {menuItems.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Tooltip label={item.label} position="left">
                    <ActionIcon
                      size="xl"
                      radius="xl"
                      variant="gradient"
                      gradient={{ from: item.color, to: item.color, deg: 135 }}
                      onClick={item.onClick}
                      className="hover-glow pulse-glow"
                      style={{
                        boxShadow: `0 4px 20px ${item.color}40`,
                      }}
                    >
                      {item.icon}
                    </ActionIcon>
                  </Tooltip>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { rotate: 45 } : { rotate: 0 }}
          transition={{ duration: 0.2 }}
        >
          <ActionIcon
            size={64}
            radius="xl"
            variant="gradient"
            gradient={{ from: 'greenCBD', to: 'teal' }}
            onClick={() => setIsOpen(!isOpen)}
            className="pulse-glow"
            style={{
              boxShadow: '0 8px 32px rgba(38, 184, 114, 0.4)',
            }}
          >
            {isOpen ? <IconX size={32} /> : <IconSparkles size={32} />}
          </ActionIcon>
        </motion.div>
      </Box>

      <WheelOfFortune opened={wheelOpened} onClose={() => setWheelOpened(false)} />
      <CBDQuiz opened={quizOpened} onClose={() => setQuizOpened(false)} />
    </>
  );
}
