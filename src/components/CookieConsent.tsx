'use client';

import { useState, useEffect } from 'react';
import { Paper, Text, Group, Button, Stack, Anchor } from '@mantine/core';
import { IconCookie } from '@tabler/icons-react';
import Link from 'next/link';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur a déjà accepté les cookies
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Afficher la bannière après un léger délai
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
  };

  const refuseCookies = () => {
    localStorage.setItem('cookie-consent', 'refused');
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <Paper
      shadow="xl"
      p="lg"
      radius="md"
      withBorder
      style={{
        position: 'fixed',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        maxWidth: '600px',
        width: 'calc(100% - 40px)',
        zIndex: 10000,
        background: 'white',
        border: '2px solid var(--mantine-color-greenCBD-6)',
      }}
    >
      <Stack gap="md">
        <Group gap="xs">
          <IconCookie size={24} color="var(--mantine-color-greenCBD-6)" />
          <Text fw={600} size="lg">
            Gestion des cookies
          </Text>
        </Group>

        <Text size="sm" c="dimmed">
          Nous utilisons des cookies essentiels pour assurer le bon fonctionnement de notre
          site (panier, authentification) et des cookies de préférence pour mémoriser vos
          choix. Aucune donnée n'est vendue à des tiers.
        </Text>

        <Text size="xs" c="dimmed">
          En savoir plus :{' '}
          <Anchor component={Link} href="/politique-confidentialite" size="xs">
            Politique de confidentialité
          </Anchor>
        </Text>

        <Group justify="space-between" wrap="nowrap">
          <Button
            variant="subtle"
            color="gray"
            onClick={refuseCookies}
            size="sm"
            fullWidth
          >
            Refuser
          </Button>
          <Button
            variant="filled"
            color="greenCBD"
            onClick={acceptCookies}
            size="sm"
            fullWidth
          >
            Accepter
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
