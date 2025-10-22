'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AppShell,
  Burger,
  Group,
  Text,
  NavLink,
  Stack,
  Badge,
  Button,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconDashboard,
  IconPackage,
  IconShoppingCart,
  IconUsers,
  IconSettings,
  IconLeaf,
  IconHome,
  IconLogout,
  IconHeadset,
  IconTruck,
  IconTicket,
  IconBox,
  IconCategory,
  IconChartBar,
  IconStar,
} from '@tabler/icons-react';
import { RequireAuth } from '@/components/RequireAuth';
import { useAuth } from '@/lib/AuthContext';
import { useUnreadAdminTickets } from '@/hooks/useUnreadAdminTickets';

const navLinks = [
  { href: '/admin', label: 'Dashboard', icon: IconDashboard },
  { href: '/admin/analytics', label: 'Analytics', icon: IconChartBar },
  { href: '/admin/produits', label: 'Produits', icon: IconPackage },
  { href: '/admin/bundles', label: 'Packs', icon: IconBox },
  { href: '/admin/categories', label: 'Catégories', icon: IconCategory },
  { href: '/admin/commandes', label: 'Commandes', icon: IconShoppingCart },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', icon: IconUsers },
  { href: '/admin/avis', label: 'Avis clients', icon: IconStar },
  { href: '/admin/livraison', label: 'Livraison', icon: IconTruck },
  { href: '/admin/coupons', label: 'Codes Promo', icon: IconTicket },
  { href: '/admin/support', label: 'Support', icon: IconHeadset },
  { href: '/admin/parametres', label: 'Paramètres', icon: IconSettings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [opened, { toggle }] = useDisclosure();
  const pathname = usePathname();
  const { signOut, user } = useAuth();
  const { unreadCount } = useUnreadAdminTickets();

  // Ne pas protéger la page de login
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <RequireAuth requireAdmin>
    <AppShell
      header={{ height: 84 }}
      navbar={{
        width: 250,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShell.Header
        style={{
          background: 'var(--gradient-secondary)',
          borderBottom: 'none',
        }}
      >
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" color="white" />
            <Group gap="xs">
              <IconLeaf size={24} color="white" />
              <Text c="white" size="lg" fw={700}>
                Admin CBD
              </Text>
            </Group>
          </Group>
          <Group gap="md">
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Group gap="xs">
                <IconHome size={20} color="white" />
                <Text c="white" size="sm">
                  Retour au site
                </Text>
              </Group>
            </Link>
            <Button
              variant="subtle"
              color="white"
              leftSection={<IconLogout size={18} />}
              onClick={() => signOut()}
              size="sm"
            >
              Déconnexion
            </Button>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Stack gap="xs">
          {navLinks.map((link) => (
            <NavLink
              key={link.href}
              component={Link}
              href={link.href}
              label={
                link.href === '/admin/support' && unreadCount > 0 ? (
                  <Group justify="space-between" style={{ flex: 1 }}>
                    <span>{link.label}</span>
                    <Badge size="sm" variant="filled" color="red" circle>
                      {unreadCount}
                    </Badge>
                  </Group>
                ) : (
                  link.label
                )
              }
              leftSection={<link.icon size={20} stroke={1.5} />}
              active={pathname === link.href}
              variant="filled"
            />
          ))}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
    </RequireAuth>
  );
}
