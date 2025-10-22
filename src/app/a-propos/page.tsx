'use client';

import {
  Container,
  Title,
  Text,
  AppShell,
  Stack,
  Paper,
  Divider,
  Grid,
  ThemeIcon,
  List,
  Group,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {
  IconLeaf,
  IconShieldCheck,
  IconTruck,
  IconHeart,
  IconCertificate,
  IconUsers,
} from '@tabler/icons-react';

export default function AProposPage() {
  return (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="lg" py={60}>
          <Stack gap="xl">
            {/* En-tête */}
            <Paper p="xl" radius="md" withBorder>
              <Stack gap="md" align="center">
                <ThemeIcon size={80} radius={80} variant="light" color="greenCBD">
                  <IconLeaf size={40} />
                </ThemeIcon>
                <Title order={1} ta="center">
                  À propos de Marché du CBD
                </Title>
                <Text size="lg" c="dimmed" ta="center" maw={700}>
                  Votre partenaire de confiance pour des produits CBD de qualité,
                  100% légaux et testés en laboratoire.
                </Text>
              </Stack>
            </Paper>

            {/* Notre mission */}
            <Paper p="xl" radius="md" withBorder>
              <Stack gap="md">
                <Group gap="xs">
                  <IconHeart size={24} color="var(--mantine-color-greenCBD-6)" />
                  <Title order={2}>Notre mission</Title>
                </Group>
                <Divider />
                <Text>
                  Chez Marché du CBD, nous croyons en la puissance naturelle du cannabidiol
                  pour améliorer le bien-être au quotidien. Notre mission est de rendre
                  accessible à tous des produits CBD de la plus haute qualité, cultivés
                  dans le respect de l'environnement et conformes à la législation française.
                </Text>
                <Text>
                  Nous sélectionnons rigoureusement nos producteurs partenaires et testons
                  chaque lot en laboratoire indépendant pour garantir une qualité
                  irréprochable et un taux de THC inférieur à 0,3%.
                </Text>
              </Stack>
            </Paper>

            {/* Nos valeurs */}
            <Paper p="xl" radius="md" withBorder>
              <Stack gap="md">
                <Title order={2}>Nos valeurs</Title>
                <Divider />
                <Grid>
                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <ThemeIcon size="lg" radius="md" color="greenCBD">
                          <IconShieldCheck size={20} />
                        </ThemeIcon>
                        <Text fw={600}>Qualité & Sécurité</Text>
                      </Group>
                      <Text size="sm" c="dimmed" pl="lg">
                        Tous nos produits sont testés en laboratoire certifié.
                        Nous garantissons une conformité totale avec la législation.
                      </Text>
                    </Stack>
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <ThemeIcon size="lg" radius="md" color="greenCBD">
                          <IconLeaf size={20} />
                        </ThemeIcon>
                        <Text fw={600}>Naturel & Bio</Text>
                      </Group>
                      <Text size="sm" c="dimmed" pl="lg">
                        Culture sans pesticides, sans OGM. Nos producteurs
                        respectent l'environnement et les cycles naturels.
                      </Text>
                    </Stack>
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <ThemeIcon size="lg" radius="md" color="greenCBD">
                          <IconTruck size={20} />
                        </ThemeIcon>
                        <Text fw={600}>Livraison Rapide</Text>
                      </Group>
                      <Text size="sm" c="dimmed" pl="lg">
                        Expédition sous 24-48h en emballage discret.
                        Livraison gratuite dès 50€ d'achat.
                      </Text>
                    </Stack>
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, md: 6 }}>
                    <Stack gap="xs">
                      <Group gap="xs">
                        <ThemeIcon size="lg" radius="md" color="greenCBD">
                          <IconUsers size={20} />
                        </ThemeIcon>
                        <Text fw={600}>Service Client</Text>
                      </Group>
                      <Text size="sm" c="dimmed" pl="lg">
                        Une équipe à votre écoute pour vous conseiller et
                        répondre à toutes vos questions.
                      </Text>
                    </Stack>
                  </Grid.Col>
                </Grid>
              </Stack>
            </Paper>

            {/* Nos garanties */}
            <Paper p="xl" radius="md" withBorder>
              <Stack gap="md">
                <Group gap="xs">
                  <IconCertificate size={24} color="var(--mantine-color-greenCBD-6)" />
                  <Title order={2}>Nos garanties</Title>
                </Group>
                <Divider />
                <List spacing="sm" icon={<IconShieldCheck size={18} color="var(--mantine-color-greenCBD-6)" />}>
                  <List.Item>
                    <strong>Taux de THC {'<'} 0,3%</strong> - Conforme à la réglementation française
                  </List.Item>
                  <List.Item>
                    <strong>Analyses en laboratoire</strong> - Certificats disponibles pour chaque lot
                  </List.Item>
                  <List.Item>
                    <strong>Culture européenne</strong> - Traçabilité complète de la graine au produit fini
                  </List.Item>
                  <List.Item>
                    <strong>Sans pesticides</strong> - Culture respectueuse de l'environnement
                  </List.Item>
                  <List.Item>
                    <strong>Paiement sécurisé</strong> - Transactions chiffrées SSL
                  </List.Item>
                  <List.Item>
                    <strong>Droit de rétractation</strong> - 14 jours pour changer d'avis
                  </List.Item>
                  <List.Item>
                    <strong>Service client réactif</strong> - Réponse sous 48h maximum
                  </List.Item>
                </List>
              </Stack>
            </Paper>

            {/* Légalité */}
            <Paper p="xl" radius="md" withBorder style={{ background: '#f0fdf4' }}>
              <Stack gap="md">
                <Title order={2}>100% Légal en France</Title>
                <Divider />
                <Text>
                  Tous nos produits respectent scrupuleusement la législation française en vigueur
                  concernant le cannabidiol (CBD). Le CBD est légal en France à condition que :
                </Text>
                <List spacing="sm">
                  <List.Item>Le taux de THC soit inférieur à 0,3%</List.Item>
                  <List.Item>Les variétés de chanvre soient autorisées par la réglementation européenne</List.Item>
                  <List.Item>Les produits soient issus de chanvre industriel</List.Item>
                </List>
                <Text c="dimmed" size="sm" mt="md">
                  <strong>Attention :</strong> Nos produits ne sont pas des médicaments et ne peuvent
                  se substituer à un traitement médical. Ils sont vendus à des fins de bien-être
                  uniquement. Consultez un professionnel de santé avant utilisation si vous êtes
                  enceinte, allaitante ou sous traitement médical.
                </Text>
              </Stack>
            </Paper>

            {/* Contact */}
            <Paper p="xl" radius="md" withBorder>
              <Stack gap="md">
                <Title order={2}>Nous contacter</Title>
                <Divider />
                <Text>
                  Une question ? Une suggestion ? N'hésitez pas à nous contacter :
                </Text>
                <Stack gap="xs" pl="md">
                  <Text size="sm">
                    <strong>Email :</strong>{' '}
                    <Text component="a" href="mailto:contact@marcheducbd.fr" c="greenCBD">
                      contact@marcheducbd.fr
                    </Text>
                  </Text>
                  <Text size="sm">
                    <strong>Support client :</strong> Disponible via notre{' '}
                    <Text component="a" href="/support" c="greenCBD" style={{ textDecoration: 'underline' }}>
                      page de support
                    </Text>
                  </Text>
                  <Text size="sm">
                    <strong>Siège social :</strong> 31000 TOULOUSE
                  </Text>
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
  );
}
