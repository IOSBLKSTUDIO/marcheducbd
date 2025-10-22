'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AppShell,
  Burger,
  Group,
  Badge,
  Text,
  Container,
  Menu,
  Box,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useDisclosure } from '@mantine/hooks';
import {
  IconShoppingCart,
  IconLeaf,
  IconChevronDown,
  IconTruck,
  IconShieldCheck,
  IconSparkles,
  IconUser,
  IconLogin,
  IconLogout,
  IconUserPlus,
  IconHeadset,
  IconPackage,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useCart } from '@/lib/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { CartDrawer } from './CartDrawer';
import { SmartSearch } from './SmartSearch';
import { useUnreadTickets } from '@/hooks/useUnreadTickets';

export function Header() {
  const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
  const [cartOpened, { open: openCart, close: closeCart }] = useDisclosure();
  const { itemCount, total } = useCart();
  const { user, userProfile, signOut } = useAuth();
  const { unreadCount } = useUnreadTickets();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Show header when scrolling up or at top
      if (currentScrollY < lastScrollY || currentScrollY < 10) {
        setIsVisible(true);
      }
      // Hide header when scrolling down and past threshold
      else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <>
      {/* Top Bar - Fixed position, se cache au scroll */}
      <Box
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: '#007842',
          zIndex: 101,
          transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 0.3s ease-in-out',
        }}
      >
            <Container size="xl" px="md">
              <Group justify="space-between" h={32}>
                <Group gap="lg" visibleFrom="md" style={{ fontSize: '11px' }}>
                  <Group gap={4}>
                    <IconTruck size={13} color="white" style={{ opacity: 0.9 }} />
                    <Text size="10px" c="white" fw={500} style={{ letterSpacing: '0.3px' }}>
                      Livraison gratuite dès 50€
                    </Text>
                  </Group>
                  <Group gap={4}>
                    <IconShieldCheck size={13} color="white" style={{ opacity: 0.9 }} />
                    <Text size="10px" c="white" fw={500} style={{ letterSpacing: '0.3px' }}>
                      Paiement sécurisé
                    </Text>
                  </Group>
                </Group>

                {/* Version mobile simplifiée */}
                <Group gap="md" hiddenFrom="md">
                  <Text size="10px" c="white" fw={500} style={{ letterSpacing: '0.3px' }}>
                    🚚 Livraison gratuite
                  </Text>
                </Group>

                <motion.div whileHover={{ scale: 1.03 }}>
                  <Link href="/produits" style={{ textDecoration: 'none' }}>
                    <Badge
                      size="xs"
                      variant="filled"
                      color="orange"
                      leftSection={<IconSparkles size={10} />}
                      style={{
                        background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
                        cursor: 'pointer',
                        height: '18px',
                        fontSize: '9px',
                        paddingLeft: '6px',
                        paddingRight: '8px',
                      }}
                    >
                      -20% PROMO
                    </Badge>
                  </Link>
                </motion.div>
              </Group>
            </Container>
      </Box>

      {/* Divider horizontal - se cache avec la top bar */}
      <Box
        style={{
          position: 'fixed',
          top: '32px',
          left: 0,
          right: 0,
          height: '1px',
          background: 'rgba(255, 255, 255, 0.15)',
          zIndex: 101,
          transform: isVisible ? 'translateY(0)' : 'translateY(-33px)',
          transition: 'transform 0.3s ease-in-out',
        }}
      />

      {/* Main Header compact */}
      <AppShell.Header
        style={{
          boxShadow: 'none',
          border: 'none',
          zIndex: 100,
          marginTop: isVisible ? '33px' : '0',
          transition: 'margin-top 0.3s ease-in-out',
        }}
      >
          <Box
            style={{
              background: '#007842',
              height: '100%',
            }}
          >
            <Container size="xl" px="md">
              <Group h={52} justify="space-between" gap="md">
                {/* Logo compact */}
                <Group gap="sm">
                  <Burger
                    opened={mobileOpened}
                    onClick={toggleMobile}
                    hiddenFrom="sm"
                    size="sm"
                    color="white"
                  />
                  <Link href="/" style={{ textDecoration: 'none', color: 'white' }}>
                    <Group gap={5}>
                      <IconLeaf size={20} />
                      <Text size="md" fw={700} visibleFrom="sm" style={{ letterSpacing: '-0.5px' }}>
                        Marché du CBD
                      </Text>
                    </Group>
                  </Link>
                </Group>

                {/* Navigation ultra-compacte */}
                <Group gap="xs" visibleFrom="md">
                  <Link href="/" style={{ textDecoration: 'none' }}>
                    <Text c="white" fw={500} size="xs" style={{ padding: '4px 8px' }}>
                      Accueil
                    </Text>
                  </Link>

                  <Menu trigger="hover" openDelay={100} closeDelay={400}>
                    <Menu.Target>
                      <LoadingButton
                        variant="subtle"
                        color="white"
                        size="compact-xs"
                        rightSection={<IconChevronDown size={12} />}
                        styles={{
                          root: { height: '28px', fontSize: '12px', padding: '0 10px' },
                        }}
                      >
                        Produits
                      </LoadingButton>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item component={Link} href="/produits?category=huiles">
                        Huiles CBD
                      </Menu.Item>
                      <Menu.Item component={Link} href="/produits?category=fleurs">
                        Fleurs CBD
                      </Menu.Item>
                      <Menu.Item component={Link} href="/produits?category=cosmetiques">
                        Cosmétiques
                      </Menu.Item>
                      <Menu.Item component={Link} href="/produits?category=infusions">
                        Infusions
                      </Menu.Item>
                      <Menu.Item component={Link} href="/produits?category=resines">
                        Résines
                      </Menu.Item>
                      <Menu.Item component={Link} href="/produits?category=vapotage">
                        Vapotage
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>

                  <Menu trigger="hover" openDelay={100} closeDelay={400}>
                    <Menu.Target>
                      <LoadingButton
                        variant="subtle"
                        color="white"
                        size="compact-xs"
                        rightSection={<IconChevronDown size={12} />}
                        styles={{
                          root: { height: '28px', fontSize: '12px', padding: '0 10px' },
                        }}
                      >
                        Packs
                      </LoadingButton>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item component={Link} href="/packs" leftSection={<IconPackage size={16} />}>
                        Packs pré-configurés
                      </Menu.Item>
                      <Menu.Item component={Link} href="/pack" leftSection={<IconSparkles size={16} />}>
                        Créer mon pack
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>

                  <Box style={{ position: 'relative' }}>
                    <LoadingButton
                      component={Link}
                      href="/support"
                      variant="subtle"
                      color="white"
                      size="compact-xs"
                      leftSection={<IconHeadset size={12} />}
                      styles={{
                        root: { height: '28px', fontSize: '12px', padding: '0 10px' },
                      }}
                    >
                      Support
                    </LoadingButton>
                    {unreadCount > 0 && (
                      <Badge
                        size="xs"
                        variant="filled"
                        color="red"
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          minWidth: '18px',
                          height: '18px',
                          padding: '0 4px',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          zIndex: 10,
                        }}
                      >
                        {unreadCount}
                      </Badge>
                    )}
                  </Box>
                </Group>

                {/* Search compact with animation */}
                <Box visibleFrom="md">
                  <SmartSearch />
                </Box>

                {/* Actions compactes */}
                <Group gap={6}>
                  {/* User Menu */}
                  {user ? (
                    <Menu>
                      <Menu.Target>
                        <LoadingButton
                          variant="subtle"
                          color="white"
                          size="compact-xs"
                          leftSection={<IconUser size={15} />}
                          styles={{
                            root: { height: '32px', fontSize: '12px' },
                          }}
                        >
                          {userProfile?.firstName || userProfile?.displayName || user.email?.split('@')[0] || 'Mon compte'}
                        </LoadingButton>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          component={Link}
                          href="/compte"
                          leftSection={<IconUser size={16} />}
                        >
                          Mon compte
                        </Menu.Item>
                        <Menu.Item
                          component={Link}
                          href="/support"
                          leftSection={<IconHeadset size={16} />}
                          rightSection={
                            unreadCount > 0 ? (
                              <Badge size="xs" variant="filled" color="red" circle>
                                {unreadCount}
                              </Badge>
                            ) : null
                          }
                        >
                          Support
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconLogout size={16} />}
                          onClick={() => signOut()}
                        >
                          Déconnexion
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  ) : (
                    <Group gap={4}>
                      <LoadingButton
                        component={Link}
                        href="/connexion"
                        variant="subtle"
                        color="white"
                        size="compact-xs"
                        leftSection={<IconLogin size={14} />}
                        styles={{
                          root: { height: '28px', fontSize: '11px' },
                        }}
                      >
                        <Text visibleFrom="sm">Connexion</Text>
                      </LoadingButton>
                      <LoadingButton
                        component={Link}
                        href="/inscription"
                        variant="white"
                        color="greenCBD"
                        size="compact-xs"
                        leftSection={<IconUserPlus size={14} />}
                        styles={{
                          root: { height: '28px', fontSize: '11px' },
                        }}
                      >
                        <Text visibleFrom="sm">Inscription</Text>
                      </LoadingButton>
                    </Group>
                  )}

                  {/* Cart ultra-compact */}
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <LoadingButton
                      variant="white"
                      color="greenCBD"
                      size="compact-xs"
                      leftSection={<IconShoppingCart size={15} />}
                      onClick={openCart}
                      styles={{
                        root: {
                          height: '32px',
                          fontSize: '12px',
                          fontWeight: 700,
                          padding: itemCount > 0 ? '0 12px' : '0 10px',
                          position: 'relative',
                          overflow: 'visible',
                        },
                      }}
                    >
                      {itemCount > 0 && (
                        <>
                          <Badge
                            size="xs"
                            variant="filled"
                            color="orange"
                            style={{
                              position: 'absolute',
                              top: -8,
                              right: -8,
                              minWidth: '20px',
                              height: '20px',
                              padding: '0 5px',
                              fontSize: '10px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              zIndex: 10,
                            }}
                          >
                            {itemCount}
                          </Badge>
                          <Text size="xs" fw={700} ml={4}>
                            {total.toFixed(2)}€
                          </Text>
                        </>
                      )}
                      {itemCount === 0 && (
                        <Text size="xs">Panier</Text>
                      )}
                    </LoadingButton>
                  </motion.div>
                </Group>
              </Group>
            </Container>
          </Box>
      </AppShell.Header>

      <CartDrawer opened={cartOpened} onClose={closeCart} />
    </>
  );
}
