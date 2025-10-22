'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  TextInput,
  PasswordInput,
  Group,
  AppShell,
  Anchor,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { IconLeaf, IconLogin, IconArrowLeft } from '@tabler/icons-react';
import { useAuth } from '@/lib/AuthContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function ConnexionPage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Email invalide'),
      password: (value) =>
        value.length < 6 ? 'Le mot de passe doit contenir au moins 6 caractères' : null,
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await signIn(values.email, values.password);
      router.push('/');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="xs" py={80}>
          <LoadingButton
            component={Link}
            href="/"
            variant="subtle"
            leftSection={<IconArrowLeft size={18} />}
            mb="xl"
          >
            Retour à l'accueil
          </LoadingButton>

          <Stack gap="xl" align="center">
            <Group gap="xs">
              <IconLeaf size={40} color="var(--mantine-color-greenCBD-6)" />
              <Title order={1}>Connexion</Title>
            </Group>

            <Paper p="xl" radius="md" withBorder w="100%">
              <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack gap="md">
                  <div>
                    <Title order={3} mb="xs">
                      Bon retour !
                    </Title>
                    <Text size="sm" c="dimmed">
                      Connectez-vous à votre compte pour accéder à vos avantages
                    </Text>
                  </div>

                  <TextInput
                    label="Email"
                    placeholder="votre@email.com"
                    required
                    {...form.getInputProps('email')}
                  />

                  <PasswordInput
                    label="Mot de passe"
                    placeholder="Votre mot de passe"
                    required
                    {...form.getInputProps('password')}
                  />

                  <LoadingButton
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={loading}
                    leftSection={<IconLogin size={20} />}
                  >
                    Se connecter
                  </LoadingButton>
                </Stack>
              </form>
            </Paper>

            <Text size="sm" c="dimmed">
              Vous n'avez pas de compte ?{' '}
              <Anchor component={Link} href="/inscription">
                Créer un compte
              </Anchor>
            </Text>
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
