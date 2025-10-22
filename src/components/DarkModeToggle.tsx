'use client';

import { useState, useEffect } from 'react';
import { ActionIcon, useMantineColorScheme, Tooltip } from '@mantine/core';
import { IconSun, IconMoon } from '@tabler/icons-react';
import { motion } from 'framer-motion';

export function DarkModeToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = colorScheme === 'dark';

  return (
    <Tooltip label={isDark ? 'Mode clair' : 'Mode sombre'} position="bottom">
      <motion.div whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.1 }}>
        <ActionIcon
          variant="subtle"
          color={isDark ? 'yellow' : 'white'}
          size="lg"
          onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
          style={{
            transition: 'all 0.3s ease',
          }}
        >
          <motion.div
            initial={false}
            animate={{ rotate: isDark ? 180 : 0 }}
            transition={{ duration: 0.5, type: 'spring' }}
          >
            {isDark ? <IconSun size={24} /> : <IconMoon size={24} />}
          </motion.div>
        </ActionIcon>
      </motion.div>
    </Tooltip>
  );
}
