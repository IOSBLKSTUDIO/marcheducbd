'use client';

import { useState } from 'react';
import {
  Container,
  Title,
  Text,
  Stack,
  Alert,
  Paper,
  List,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconDatabase,
  IconAlertCircle,
  IconCheck,
} from '@tabler/icons-react';
import { initializeFirestore } from '@/lib/scripts/initFirestore';

export default function AdminInitPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    productsAdded?: number;
    message?: string;
  } | null>(null);

  const handleInit = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await initializeFirestore();
      setResult({
        success: true,
        productsAdded: res?.productsAdded,
        message: 'Base de données initialisée avec succès !',
      });
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || 'Une erreur est survenue',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="md" py={60}>
      <Stack gap="xl">
        <div>
          <Title order={1} mb="xs">
            Initialiser Firestore
          </Title>
          <Text c="dimmed" size="lg">
            Peupler la base de données avec les données de démonstration
          </Text>
        </div>

        <Alert
          icon={<IconAlertCircle size={20} />}
          title="Attention"
          color="orange"
        >
          Cette action va ajouter des produits de démonstration à votre base de
          données Firestore. Ne l'exécutez qu'une seule fois.
        </Alert>

        <Paper p="xl" radius="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Ce qui sera créé :</Title>
            <List>
              <List.Item>8 produits CBD de démonstration</List.Item>
              <List.Item>Différentes catégories (huiles, fleurs, cosmétiques, etc.)</List.Item>
              <List.Item>Produits avec stock, prix et informations CBD/THC</List.Item>
              <List.Item>Quelques produits marqués comme "en vedette"</List.Item>
            </List>

            <LoadingButton
              size="lg"
              leftSection={<IconDatabase size={20} />}
              onClick={handleInit}
              loading={loading}
              fullWidth
            >
              Initialiser la base de données
            </LoadingButton>
          </Stack>
        </Paper>

        {result && (
          <Alert
            icon={result.success ? <IconCheck size={20} /> : <IconAlertCircle size={20} />}
            title={result.success ? 'Succès' : 'Erreur'}
            color={result.success ? 'green' : 'red'}
          >
            {result.message}
            {result.success && result.productsAdded && (
              <Text mt="xs">
                {result.productsAdded} produits ont été ajoutés à Firestore.
              </Text>
            )}
          </Alert>
        )}

        <Alert icon={<IconAlertCircle size={20} />} color="blue">
          <Text fw={500} mb="xs">
            Prochaines étapes après l'initialisation :
          </Text>
          <List size="sm">
            <List.Item>Créer un compte admin dans Firebase Authentication</List.Item>
            <List.Item>Configurer les règles de sécurité Firestore</List.Item>
            <List.Item>Configurer Firebase Storage pour les images</List.Item>
            <List.Item>
              Personnaliser les produits depuis l'interface d'administration
            </List.Item>
          </List>
        </Alert>
      </Stack>
    </Container>
  );
}
