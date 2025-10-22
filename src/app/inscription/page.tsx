'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Force le rendu dynamique pour éviter les erreurs de pré-rendu
export const dynamic = 'force-dynamic';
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
  Checkbox,
  Anchor,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { IconLeaf, IconUserPlus, IconArrowLeft } from '@tabler/icons-react';
import { useAuth } from '@/lib/AuthContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function InscriptionPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
    validate: {
      firstName: (value) => (!value || value.trim().length === 0 ? 'Le prénom est requis' : null),
      lastName: (value) => (!value || value.trim().length === 0 ? 'Le nom est requis' : null),
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Email invalide'),
      password: (value) =>
        value.length < 6 ? 'Le mot de passe doit contenir au moins 6 caractères' : null,
      confirmPassword: (value, values) =>
        value !== values.password ? 'Les mots de passe ne correspondent pas' : null,
      acceptTerms: (value) =>
        !value ? 'Vous devez accepter les conditions générales' : null,
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await signUp(values.email, values.password, values.firstName, values.lastName);
      router.push('/');
    } catch (error) {
      console.error('Sign up error:', error);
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
              <Title order={1}>Inscription</Title>
            </Group>

            <Paper p="xl" radius="md" withBorder w="100%">
              <form onSubmit={form.onSubmit(handleSubmit)}>
                <Stack gap="md">
                  <div>
                    <Title order={3} mb="xs">
                      Créer un compte
                    </Title>
                    <Text size="sm" c="dimmed">
                      Profitez d'avantages exclusifs en créant votre compte
                    </Text>
                  </div>

                  <Group grow>
                    <TextInput
                      label="Prénom"
                      placeholder="Votre prénom"
                      required
                      {...form.getInputProps('firstName')}
                    />
                    <TextInput
                      label="Nom"
                      placeholder="Votre nom"
                      required
                      {...form.getInputProps('lastName')}
                    />
                  </Group>

                  <TextInput
                    label="Email"
                    placeholder="votre@email.com"
                    required
                    {...form.getInputProps('email')}
                  />

                  <PasswordInput
                    label="Mot de passe"
                    placeholder="Minimum 6 caractères"
                    required
                    {...form.getInputProps('password')}
                  />

                  <PasswordInput
                    label="Confirmer le mot de passe"
                    placeholder="Retapez votre mot de passe"
                    required
                    {...form.getInputProps('confirmPassword')}
                  />

                  <Checkbox
                    label={
                      <Text size="sm">
                        J'accepte les{' '}
                        <Anchor component={Link} href="/cgv" size="sm">
                          conditions générales de vente
                        </Anchor>
                      </Text>
                    }
                    {...form.getInputProps('acceptTerms', { type: 'checkbox' })}
                  />

                  <LoadingButton
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={loading}
                    leftSection={<IconUserPlus size={20} />}
                  >
                    Créer mon compte
                  </LoadingButton>
                </Stack>
              </form>
            </Paper>

            <Text size="sm" c="dimmed">
              Vous avez déjà un compte ?{' '}
              <Anchor component={Link} href="/connexion">
                Se connecter
              </Anchor>
            </Text>
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
