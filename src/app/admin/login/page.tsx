'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  TextInput,
  PasswordInput,
  Group,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { IconLeaf, IconLogin } from '@tabler/icons-react';
import { useAuth } from '@/lib/AuthContext';

export default function AdminLoginPage() {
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
      router.push('/admin');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="xs" py={80}>
      <Stack gap="xl" align="center">
        <Group gap="xs">
          <IconLeaf size={40} color="var(--mantine-color-greenCBD-6)" />
          <Title order={1}>Admin CBD</Title>
        </Group>

        <Paper p="xl" radius="md" withBorder w="100%">
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack gap="md">
              <div>
                <Title order={3} mb="xs">
                  Connexion
                </Title>
                <Text size="sm" c="dimmed">
                  Accédez à votre espace d'administration
                </Text>
              </div>

              <TextInput
                label="Email"
                placeholder="admin@marcheducbd.fr"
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
          Accès réservé aux administrateurs
        </Text>
      </Stack>
    </Container>
  );
}
