'use client';

import Link from 'next/link';
import { Container, Group, Text, Stack, Divider, ActionIcon } from '@mantine/core';
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTwitter,
  IconLeaf,
} from '@tabler/icons-react';

export function Footer() {
  return (
    <footer style={{ background: '#f8f9fa', marginTop: 'auto' }}>
      <Container size="xl" py="xl">
        <Group justify="space-between" align="flex-start">
          <Stack gap="sm" style={{ flex: 1 }}>
            <Group gap="xs">
              <IconLeaf size={24} color="var(--mantine-color-greenCBD-6)" />
              <Text size="lg" fw={700}>
                Marché du CBD
              </Text>
            </Group>
            <Text size="sm" c="dimmed">
              Votre boutique de produits CBD
              <br />
              100% légaux en France
            </Text>
          </Stack>

          <Stack gap="sm" style={{ flex: 1 }}>
            <Text fw={600}>Navigation</Text>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                Accueil
              </Text>
            </Link>
            <Link href="/produits" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                Produits
              </Text>
            </Link>
            <Link href="/a-propos" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                À propos
              </Text>
            </Link>
          </Stack>

          <Stack gap="sm" style={{ flex: 1 }}>
            <Text fw={600}>Informations légales</Text>
            <Link href="/mentions-legales" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                Mentions légales
              </Text>
            </Link>
            <Link href="/cgv" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                CGV
              </Text>
            </Link>
            <Link href="/politique-confidentialite" style={{ textDecoration: 'none' }}>
              <Text size="sm" c="dimmed">
                Politique de confidentialité
              </Text>
            </Link>
          </Stack>

          <Stack gap="sm" style={{ flex: 1 }}>
            <Text fw={600}>Suivez-nous</Text>
            <Group gap="sm">
              <ActionIcon
                size="lg"
                variant="light"
                color="blue"
                component="a"
                href="#"
              >
                <IconBrandFacebook size={20} />
              </ActionIcon>
              <ActionIcon
                size="lg"
                variant="light"
                color="pink"
                component="a"
                href="#"
              >
                <IconBrandInstagram size={20} />
              </ActionIcon>
              <ActionIcon
                size="lg"
                variant="light"
                color="cyan"
                component="a"
                href="#"
              >
                <IconBrandTwitter size={20} />
              </ActionIcon>
            </Group>
          </Stack>
        </Group>

        <Divider my="lg" />

        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            © 2025 Marché du CBD. Tous droits réservés.
          </Text>
          <Text size="sm" c="dimmed">
            Produits conformes à la législation française (THC {'<'} 0.3%)
          </Text>
        </Group>
      </Container>
    </footer>
  );
}
