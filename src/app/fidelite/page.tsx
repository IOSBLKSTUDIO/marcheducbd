'use client';

import { Container, Title, Text, Stack, Group, Card, AppShell, Table, Badge, Divider, Center, Loader, Alert } from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { LoyaltyPointsWidget } from '@/components/loyalty/LoyaltyPointsWidget';
import { LoyaltyTiersDisplay } from '@/components/loyalty/LoyaltyTiersDisplay';
import { useLoyalty } from '@/lib/hooks/useLoyalty';
import { useAuth } from '@/lib/AuthContext';
import { LoadingButton } from '@/components/LoadingButton';
import { IconGift, IconHistory, IconTrophy, IconLogin, IconUserPlus, IconAlertCircle } from '@tabler/icons-react';
import Link from 'next/link';

export default function FidelitePage() {
  const { user } = useAuth();
  const { loyaltyData, transactions, loading, error } = useLoyalty();

  if (!user) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={60}>
            <Card p="xl" ta="center">
              <IconGift size={64} stroke={1} color="var(--mantine-color-dimmed)" />
              <Title order={2} mt="md">
                Rejoignez notre programme de fidélité
              </Title>
              <Text c="dimmed" mt="xs" size="lg">
                Gagnez des points sur chaque achat et profitez d'avantages exclusifs
              </Text>
              <Group justify="center" mt="xl">
                <LoadingButton
                  component={Link}
                  href="/connexion"
                  leftSection={<IconLogin size={18} />}
                >
                  Se connecter
                </LoadingButton>
                <LoadingButton
                  component={Link}
                  href="/inscription"
                  variant="outline"
                  leftSection={<IconUserPlus size={18} />}
                >
                  Créer un compte
                </LoadingButton>
              </Group>
            </Card>

            <Divider my="xl" />

            {/* Preview des niveaux */}
            <Stack gap="md" mb="xl">
              <Title order={2} ta="center">
                Nos niveaux de fidélité
              </Title>
              <Text c="dimmed" ta="center" size="lg">
                Plus vous achetez, plus vous gagnez d'avantages
              </Text>
            </Stack>

            <LoyaltyTiersDisplay />
          </Container>
          <Footer />
        </AppShell.Main>
      </AppShell>
    );
  }

  if (loading) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={60}>
            <Center style={{ minHeight: '50vh' }}>
              <Loader size="lg" />
            </Center>
          </Container>
        </AppShell.Main>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell header={{ height: 84 }} padding={0}>
        <Header />
        <AppShell.Main>
          <Container size="xl" py={60}>
            <Alert
              icon={<IconAlertCircle size={16} />}
              title="Erreur"
              color="red"
              variant="light"
            >
              Impossible de charger vos données de fidélité. Veuillez réessayer plus tard.
            </Alert>
          </Container>
        </AppShell.Main>
      </AppShell>
    );
  }

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'Date inconnue';
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earn':
        return '➕';
      case 'redeem':
        return '➖';
      case 'deduct':
        return '⚠️';
      default:
        return '•';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earn':
        return 'green';
      case 'redeem':
        return 'blue';
      case 'deduct':
        return 'orange';
      default:
        return 'gray';
    }
  };

  return (
    <AppShell header={{ height: 84 }} padding={0}>
      <Header />
      <AppShell.Main>
        <Container size="xl" py={60}>
          <Stack gap="xl">
            {/* Header */}
            <div>
              <Group gap="xs" mb="sm">
                <IconTrophy size={32} color="var(--mantine-color-greenCBD-6)" />
                <Title order={1}>Programme de Fidélité</Title>
              </Group>
              <Text c="dimmed" size="lg">
                Gagnez des points sur chaque achat et profitez d'avantages exclusifs
              </Text>
            </div>

            {/* Points Widget */}
            {loyaltyData && <LoyaltyPointsWidget />}

            <Divider />

            {/* Tiers Display */}
            <div>
              <Title order={2} mb="md">
                Tous les niveaux
              </Title>
              <LoyaltyTiersDisplay
                currentTier={loyaltyData?.tier}
                totalPointsEarned={loyaltyData?.totalEarned}
              />
            </div>

            <Divider />

            {/* Transaction History */}
            <div>
              <Group gap="xs" mb="md">
                <IconHistory size={24} />
                <Title order={2}>Historique de vos points</Title>
              </Group>

              {transactions.length === 0 ? (
                <Card p="xl" ta="center">
                  <IconHistory size={64} stroke={1} color="var(--mantine-color-dimmed)" />
                  <Text fw={600} size="lg" mt="md" c="dimmed">
                    Aucune transaction pour le moment
                  </Text>
                  <Text size="sm" c="dimmed" mt="xs">
                    Commencez à acheter pour gagner vos premiers points !
                  </Text>
                  <LoadingButton
                    component={Link}
                    href="/produits"
                    mt="xl"
                    size="lg"
                  >
                    Découvrir nos produits
                  </LoadingButton>
                </Card>
              ) : (
                <Card padding="0" radius="md" withBorder>
                  <Table highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Date</Table.Th>
                        <Table.Th>Description</Table.Th>
                        <Table.Th ta="center">Type</Table.Th>
                        <Table.Th ta="right">Points</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {transactions.map((transaction) => (
                        <Table.Tr key={transaction.id}>
                          <Table.Td>
                            <Text size="sm">{formatDate(transaction.createdAt)}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">{transaction.description}</Text>
                            {transaction.orderId && (
                              <Text size="xs" c="dimmed">
                                Commande #{transaction.orderId.slice(-8)}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td ta="center">
                            <Badge
                              variant="light"
                              color={getTransactionColor(transaction.type)}
                              size="sm"
                              leftSection={getTransactionIcon(transaction.type)}
                            >
                              {transaction.type === 'earn'
                                ? 'Gagné'
                                : transaction.type === 'redeem'
                                  ? 'Utilisé'
                                  : 'Déduit'}
                            </Badge>
                          </Table.Td>
                          <Table.Td ta="right">
                            <Text
                              size="sm"
                              fw={600}
                              c={transaction.points >= 0 ? 'green' : 'red'}
                            >
                              {transaction.points >= 0 ? '+' : ''}
                              {transaction.points}
                            </Text>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Card>
              )}
            </div>

            {/* Info Box */}
            <Card padding="lg" radius="md" withBorder style={{ background: 'var(--mantine-color-blue-0)' }}>
              <Stack gap="sm">
                <Title order={3}>Comment ça marche ?</Title>
                <Text size="sm">
                  • <strong>Gagnez des points</strong> : 1€ dépensé = 1 point (+ bonus selon votre niveau)
                </Text>
                <Text size="sm">
                  • <strong>Utilisez vos points</strong> : 100 points = 10€ de réduction sur vos achats
                </Text>
                <Text size="sm">
                  • <strong>Montez de niveau</strong> : Plus vous accumulez de points, plus vous débloquez d'avantages
                </Text>
                <Text size="sm">
                  • <strong>Profitez des avantages</strong> : Livraison gratuite, réductions anniversaire, accès anticipé...
                </Text>
              </Stack>
            </Card>
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
