'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Center, Loader, Stack, Text, Title } from '@mantine/core';
import { useAuth } from '@/lib/AuthContext';
import { IconShieldX } from '@tabler/icons-react';

interface RequireAuthProps {
  children: ReactNode;
  redirectTo?: string;
  requireAdmin?: boolean;
}

export function RequireAuth({
  children,
  redirectTo = '/admin/login',
  requireAdmin = false
}: RequireAuthProps) {
  const { user, isAdmin, loading, userProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    console.log('🔐 RequireAuth - État:', {
      loading,
      hasUser: !!user,
      isAdmin,
      requireAdmin,
      userRole: userProfile?.role,
      userEmail: user?.email
    });

    if (!loading) {
      if (!user) {
        console.log('❌ Pas d\'utilisateur connecté, redirection vers', redirectTo);
        router.push(redirectTo);
      } else if (requireAdmin && !isAdmin) {
        // L'utilisateur est connecté mais n'est pas admin
        console.log('❌ Utilisateur non admin, redirection vers /');
        router.push('/');
      } else {
        console.log('✅ Accès autorisé');
      }
    }
  }, [user, isAdmin, loading, router, redirectTo, requireAdmin, userProfile]);

  if (loading) {
    return (
      <Center style={{ minHeight: '100vh' }}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!user) {
    return null;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <Center style={{ minHeight: '100vh' }}>
        <Stack align="center" gap="md">
          <IconShieldX size={64} color="red" />
          <Title order={2}>Accès refusé</Title>
          <Text c="dimmed">Vous n'avez pas les permissions pour accéder à cette page.</Text>
        </Stack>
      </Center>
    );
  }

  return <>{children}</>;
}
