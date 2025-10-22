'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Tabs,
  AppShell,
  Paper,
  Stack,
  Text,
  Group,
  Avatar,
  Badge,
  Card,
  Grid,
  TextInput,
  Button,
  Divider,
  ActionIcon,
  Modal,
  PasswordInput,
  Progress,
  Table,
  ThemeIcon,
  Box,
  List,
  Switch,
  Alert,
  Timeline,
  Anchor,
  Collapse,
} from '@mantine/core';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/lib/AuthContext';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconUser,
  IconMapPin,
  IconShoppingBag,
  IconSettings,
  IconEdit,
  IconTrash,
  IconPlus,
  IconPackage,
  IconGift,
  IconTrendingUp,
  IconClock,
  IconMail,
  IconBell,
  IconAlertTriangle,
  IconUserX,
  IconTruck,
  IconRocket,
  IconX,
  IconCircleCheck,
  IconExternalLink,
  IconHeadset,
  IconChevronDown,
  IconChevronUp,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/RequireAuth';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  getUserAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  type Address,
} from '@/lib/services/addresses.service';
import { updateUserProfile } from '@/lib/services/users.service';
import {
  LOYALTY_TIERS,
  getLoyaltyTransactions,
  getPointsToNextTier,
  pointsToEuro,
} from '@/lib/services/loyalty.service';
import type { LoyaltyTransaction } from '@/types';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function ComptePage() {
  const router = useRouter();
  const { user, userProfile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<string | null>('profil');

  return (
    <RequireAuth redirectTo="/connexion">
      {user && (
    <AppShell header={{ height: 52 }} padding={0}>
      <Header />
      <AppShell.Main style={{ paddingTop: '52px' }}>
        <Container size="xl" py={60}>
          <Stack gap="xl">
            {/* En-tête du compte */}
            <Paper p="xl" radius="md" withBorder>
              <Group>
                <Avatar size={80} radius={80} color="greenCBD">
                  <IconUser size={40} />
                </Avatar>
                <div style={{ flex: 1 }}>
                  <Group gap="xs" mb="xs">
                    <Title order={2}>Mon compte</Title>
                    {userProfile?.role === 'admin' && (
                      <Badge variant="gradient" gradient={{ from: 'greenCBD', to: 'teal' }}>
                        Administrateur
                      </Badge>
                    )}
                  </Group>
                  <Text size="sm" c="dimmed">
                    {user.email}
                  </Text>
                  <Text size="xs" c="dimmed" mt="xs">
                    Membre depuis {new Date(user.metadata.creationTime || '').toLocaleDateString('fr-FR')}
                  </Text>
                </div>
              </Group>
            </Paper>

            {/* Onglets */}
            <Tabs value={activeTab} onChange={setActiveTab}>
              <Tabs.List>
                <Tabs.Tab value="profil" leftSection={<IconUser size={16} />}>
                  Profil
                </Tabs.Tab>
                <Tabs.Tab value="adresses" leftSection={<IconMapPin size={16} />}>
                  Adresses
                </Tabs.Tab>
                <Tabs.Tab value="commandes" leftSection={<IconShoppingBag size={16} />}>
                  Mes commandes
                </Tabs.Tab>
                <Tabs.Tab value="fidelite" leftSection={<IconGift size={16} />}>
                  Fidélité
                </Tabs.Tab>
                <Tabs.Tab value="parametres" leftSection={<IconSettings size={16} />}>
                  Paramètres
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="profil" pt="xl">
                <ProfilTab user={user} userProfile={userProfile} />
              </Tabs.Panel>

              <Tabs.Panel value="adresses" pt="xl">
                <AdressesTab userId={user.uid} />
              </Tabs.Panel>

              <Tabs.Panel value="commandes" pt="xl">
                <CommandesTab userId={user.uid} />
              </Tabs.Panel>

              <Tabs.Panel value="fidelite" pt="xl">
                <FideliteTab userId={user.uid} userProfile={userProfile} />
              </Tabs.Panel>

              <Tabs.Panel value="parametres" pt="xl">
                <ParametresTab signOut={signOut} />
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Container>
        <Footer />
      </AppShell.Main>
    </AppShell>
      )}
    </RequireAuth>
  );
}

// Onglet Profil
function ProfilTab({ user, userProfile }: { user: any; userProfile: any }) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      firstName: userProfile?.firstName || '',
      lastName: userProfile?.lastName || '',
      phone: userProfile?.phone || '',
    },
  });

  // Recharger les valeurs si le profil change
  useEffect(() => {
    if (userProfile) {
      form.setValues({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        phone: userProfile.phone || '',
      });
    }
  }, [userProfile]);

  const handleSaveProfile = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await updateUserProfile(user.uid, {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
      });

      notifications.show({
        title: 'Profil mis à jour',
        message: 'Vos informations ont été enregistrées',
        color: 'green',
      });

      setEditingProfile(false);

      // Recharger la page pour mettre à jour le contexte
      window.location.reload();
    } catch (error) {
      console.error('Error updating profile:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de mettre à jour le profil',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper p="xl" radius="md" withBorder>
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={3}>Informations personnelles</Title>
          <Button
            variant="light"
            leftSection={<IconEdit size={16} />}
            onClick={() => setEditingProfile(!editingProfile)}
          >
            {editingProfile ? 'Annuler' : 'Modifier'}
          </Button>
        </Group>

        <Divider />

        <form onSubmit={form.onSubmit(handleSaveProfile)}>
          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="Prénom"
                placeholder="Jean"
                disabled={!editingProfile}
                {...form.getInputProps('firstName')}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="Nom"
                placeholder="Dupont"
                disabled={!editingProfile}
                {...form.getInputProps('lastName')}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="Email"
                value={user.email}
                disabled
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="Téléphone"
                placeholder="06 12 34 56 78"
                disabled={!editingProfile}
                {...form.getInputProps('phone')}
              />
            </Grid.Col>
          </Grid>

          {editingProfile && (
            <Group justify="flex-end" mt="md">
              <Button
                variant="subtle"
                onClick={() => {
                  setEditingProfile(false);
                  form.setValues({
                    firstName: userProfile?.firstName || '',
                    lastName: userProfile?.lastName || '',
                    phone: userProfile?.phone || '',
                  });
                }}
                disabled={loading}
              >
                Annuler
              </Button>
              <LoadingButton type="submit" loading={loading}>
                Enregistrer les modifications
              </LoadingButton>
            </Group>
          )}
        </form>
      </Stack>
    </Paper>
  );
}

// Onglet Adresses
function AdressesTab({ userId }: { userId: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const loadAddresses = async () => {
    try {
      const userAddresses = await getUserAddresses(userId);
      setAddresses(userAddresses);
    } catch (error) {
      console.error('Error loading addresses:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les adresses',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, [userId]);

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await deleteAddress(addressId);
      notifications.show({
        title: 'Adresse supprimée',
        message: 'L\'adresse a été supprimée',
        color: 'green',
      });
      loadAddresses();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de supprimer l\'adresse',
        color: 'red',
      });
    }
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId, userId);
      notifications.show({
        title: 'Adresse par défaut',
        message: 'Cette adresse est maintenant votre adresse par défaut',
        color: 'green',
      });
      loadAddresses();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de définir l\'adresse par défaut',
        color: 'red',
      });
    }
  };

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={3}>Mes adresses de livraison</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={open}>
          Ajouter une adresse
        </Button>
      </Group>

      {addresses.length === 0 ? (
        <Paper p="xl" radius="md" withBorder>
          <Stack align="center" gap="md">
            <IconMapPin size={48} color="gray" />
            <Text c="dimmed" ta="center">
              Vous n'avez pas encore d'adresse enregistrée
            </Text>
            <Button onClick={open}>Ajouter ma première adresse</Button>
          </Stack>
        </Paper>
      ) : (
        <Grid>
          {addresses.map((address) => (
            <Grid.Col key={address.id} span={{ base: 12, md: 6 }}>
              <Card padding="lg" radius="md" withBorder>
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fw={600}>{address.label}</Text>
                    <Group gap="xs">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDeleteAddress(address.id!)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Group>
                  <Text size="sm">{address.street}</Text>
                  <Text size="sm">
                    {address.postalCode} {address.city}
                  </Text>
                  <Text size="sm">{address.country}</Text>
                  {address.phone && (
                    <Text size="sm" c="dimmed">
                      Tel: {address.phone}
                    </Text>
                  )}
                  {address.isDefault ? (
                    <Badge size="sm" variant="light" color="greenCBD">
                      Adresse par défaut
                    </Badge>
                  ) : (
                    <Button
                      size="xs"
                      variant="light"
                      onClick={() => handleSetDefault(address.id!)}
                    >
                      Définir par défaut
                    </Button>
                  )}
                </Stack>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      )}

      <Modal opened={opened} onClose={close} title="Ajouter une adresse" size="lg">
        <AddressForm onClose={close} userId={userId} onSuccess={loadAddresses} />
      </Modal>
    </Stack>
  );
}

// Formulaire d'ajout d'adresse
function AddressForm({
  onClose,
  userId,
  onSuccess,
}: {
  onClose: () => void;
  userId: string;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      label: '',
      street: '',
      city: '',
      postalCode: '',
      country: 'France',
      phone: '',
      isDefault: false,
    },
    validate: {
      label: (value) => (value.length < 2 ? 'Libellé requis' : null),
      street: (value) => (value.length < 5 ? 'Adresse trop courte' : null),
      city: (value) => (value.length < 2 ? 'Ville requise' : null),
      postalCode: (value) => (/^\d{5}$/.test(value) ? null : 'Code postal invalide'),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      await createAddress({
        ...values,
        userId,
      });
      notifications.show({
        title: 'Adresse ajoutée',
        message: 'Votre adresse a été enregistrée',
        color: 'green',
      });
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding address:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible d\'ajouter l\'adresse',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md">
        <TextInput
          label="Libellé"
          placeholder="Maison, Bureau, etc."
          required
          {...form.getInputProps('label')}
        />
        <TextInput
          label="Adresse"
          placeholder="123 Rue de la Paix"
          required
          {...form.getInputProps('street')}
        />
        <Grid>
          <Grid.Col span={6}>
            <TextInput
              label="Code postal"
              placeholder="75001"
              required
              {...form.getInputProps('postalCode')}
            />
          </Grid.Col>
          <Grid.Col span={6}>
            <TextInput
              label="Ville"
              placeholder="Paris"
              required
              {...form.getInputProps('city')}
            />
          </Grid.Col>
        </Grid>
        <TextInput
          label="Téléphone"
          placeholder="06 12 34 56 78"
          {...form.getInputProps('phone')}
        />
        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <LoadingButton type="submit" loading={loading}>
            Enregistrer
          </LoadingButton>
        </Group>
      </Stack>
    </form>
  );
}

// Onglet Commandes
function CommandesTab({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());

  const loadOrders = async () => {
    try {
      const ordersRef = collection(db, 'orders');
      const q = query(
        ordersRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);

      const ordersData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les commandes',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [userId]);

  const toggleOrder = (orderId: string) => {
    setExpandedOrders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  };

  return (
    <Stack gap="md">
      <Title order={3}>Historique de mes commandes</Title>

      {orders.length === 0 ? (
        <Paper p="xl" radius="md" withBorder>
          <Stack align="center" gap="md">
            <IconPackage size={48} color="gray" />
            <Text c="dimmed" ta="center">
              Vous n'avez pas encore passé de commande
            </Text>
            <Button component="a" href="/produits">
              Découvrir nos produits
            </Button>
          </Stack>
        </Paper>
      ) : (
        <Stack gap="md">
          {orders.map((order) => {
            const statusConfig = {
              pending: { color: 'yellow', label: 'En attente' },
              processing: { color: 'blue', label: 'En cours' },
              shipped: { color: 'cyan', label: 'Expédiée' },
              delivered: { color: 'green', label: 'Livrée' },
              cancelled: { color: 'red', label: 'Annulée' },
            };

            const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;
            const isExpanded = expandedOrders.has(order.id);

            return (
              <Card key={order.id} padding="lg" radius="md" withBorder>
                <Stack gap="md">
                  {/* En-tête cliquable de la commande */}
                  <Group
                    justify="space-between"
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleOrder(order.id)}
                  >
                    <div style={{ flex: 1 }}>
                      <Group gap="xs" mb="xs">
                        <Text fw={700} size="lg">
                          Commande #{order.id.slice(0, 8).toUpperCase()}
                        </Text>
                        <Badge color={status.color} size="lg">
                          {status.label}
                        </Badge>
                      </Group>
                      <Group gap="md">
                        <Text size="sm" c="dimmed">
                          {new Date(order.createdAt?.toDate ? order.createdAt.toDate() : order.createdAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </Text>
                        <Text size="sm" c="dimmed">•</Text>
                        <Text size="sm" fw={600} c="greenCBD">
                          {order.total?.toFixed(2)} €
                        </Text>
                        <Text size="sm" c="dimmed">•</Text>
                        <Text size="sm" c="dimmed">
                          {order.items?.length || 0} article{(order.items?.length || 0) > 1 ? 's' : ''}
                        </Text>
                      </Group>
                    </div>
                    <ActionIcon variant="subtle" size="lg">
                      {isExpanded ? <IconChevronUp size={20} /> : <IconChevronDown size={20} />}
                    </ActionIcon>
                  </Group>

                  <Collapse in={isExpanded}>
                    <Stack gap="md">
                      <Divider />

                  {/* Liste des produits */}
                  <Stack gap="xs">
                    <Text size="sm" fw={600} c="dimmed">
                      Articles commandés :
                    </Text>
                    {order.items?.map((item: any, index: number) => (
                      <Group key={index} justify="space-between" p="xs" style={{ background: '#f8f9fa', borderRadius: '8px' }}>
                        <div style={{ flex: 1 }}>
                          <Text size="sm" fw={500}>
                            {item.product?.name || 'Produit'}
                          </Text>
                          <Text size="xs" c="dimmed">
                            Quantité: {item.quantity}
                          </Text>
                        </div>
                        <Text size="sm" fw={600}>
                          {((item.product?.price || 0) * item.quantity).toFixed(2)} €
                        </Text>
                      </Group>
                    ))}
                  </Stack>

                  <Divider />

                  {/* Numéro de suivi */}
                  {order.trackingNumber && (
                    <Paper p="md" withBorder style={{ background: '#f0fdf4', borderColor: '#22c55e' }}>
                      <Stack gap="xs">
                        <Text size="sm" fw={600} c="green">
                          📦 Informations de suivi
                        </Text>
                        <Group gap="xs">
                          <Text size="sm" fw={500}>
                            Numéro de suivi :
                          </Text>
                          <Text size="sm" c="dimmed" style={{ fontFamily: 'monospace' }}>
                            {order.trackingNumber}
                          </Text>
                        </Group>
                        {order.trackingUrl && (
                          <Anchor href={order.trackingUrl} target="_blank" size="sm">
                            <Group gap="xs">
                              <Text>Suivre ma commande</Text>
                              <IconExternalLink size={14} />
                            </Group>
                          </Anchor>
                        )}
                      </Stack>
                    </Paper>
                  )}

                  {/* Historique de la commande */}
                  {order.statusHistory && order.statusHistory.length > 0 && (
                    <Paper p="md" withBorder>
                      <Text size="sm" fw={600} c="dimmed" mb="md">
                        Suivi de commande
                      </Text>
                      <Timeline active={order.statusHistory.length - 1} bulletSize={20} lineWidth={2}>
                        {order.statusHistory.map((entry: any, index: number) => (
                          <Timeline.Item
                            key={index}
                            bullet={
                              entry.status === 'cancelled' ? <IconX size={10} /> :
                              entry.status === 'delivered' ? <IconCircleCheck size={10} /> :
                              entry.status === 'shipped' ? <IconTruck size={10} /> :
                              entry.status === 'processing' ? <IconPackage size={10} /> :
                              <IconClock size={10} />
                            }
                            title={statusConfig[entry.status as keyof typeof statusConfig]?.label || 'Statut'}
                          >
                            <Text size="xs" c="dimmed">
                              {new Date(entry.timestamp?.toDate ? entry.timestamp.toDate() : entry.timestamp).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </Text>
                            {entry.note && (
                              <Text size="xs" mt={4}>
                                {entry.note}
                              </Text>
                            )}
                          </Timeline.Item>
                        ))}
                      </Timeline>
                    </Paper>
                  )}

                  <Divider />

                  {/* Mode et adresse de livraison */}
                  {order.shippingAddress && (
                    <div>
                      <Text size="sm" fw={600} c="dimmed" mb="xs">
                        Livraison :
                      </Text>

                      {/* Mode de livraison */}
                      <Group gap="xs" mb="sm">
                        {order.deliveryMethod === 'home' && (
                          <>
                            <IconTruck size={16} color="var(--mantine-color-blue-6)" />
                            <Text size="sm" fw={500}>Livraison à domicile</Text>
                          </>
                        )}
                        {order.deliveryMethod === 'relay' && (
                          <>
                            <IconMapPin size={16} color="var(--mantine-color-blue-6)" />
                            <Text size="sm" fw={500}>Point relais</Text>
                          </>
                        )}
                        {order.deliveryMethod === 'express' && (
                          <>
                            <IconRocket size={16} color="var(--mantine-color-orange-6)" />
                            <Text size="sm" fw={500}>Livraison express</Text>
                          </>
                        )}
                      </Group>

                      {/* Point relais si applicable */}
                      {order.deliveryMethod === 'relay' && order.shippingAddress.relayPointName && (
                        <Paper p="xs" mb="xs" style={{ background: '#f0f8ff', border: '1px solid #4dabf7' }}>
                          <Text size="xs" fw={600} c="blue">
                            Point relais sélectionné :
                          </Text>
                          <Text size="xs">
                            {order.shippingAddress.relayPointName}
                          </Text>
                        </Paper>
                      )}

                      {/* Adresse */}
                      <Text size="sm" c="dimmed" mb={4}>
                        {order.deliveryMethod === 'relay' ? 'Adresse de facturation' : 'Adresse de livraison'} :
                      </Text>
                      <Text size="sm">
                        {order.shippingAddress.street}
                      </Text>
                      <Text size="sm">
                        {order.shippingAddress.postalCode} {order.shippingAddress.city}
                      </Text>
                      <Text size="sm">
                        {order.shippingAddress.country}
                      </Text>
                    </div>
                  )}

                      <Divider />

                      {/* Total et actions */}
                      <Group justify="space-between">
                        <Text fw={600}>Total</Text>
                        <Text fw={700} size="xl" c="greenCBD">
                          {order.total?.toFixed(2)} €
                        </Text>
                      </Group>

                      {/* Bouton support */}
                      <Button
                        component="a"
                        href={`/support?orderId=${order.id}`}
                        variant="light"
                        color="blue"
                        leftSection={<IconHeadset size={16} />}
                        fullWidth
                      >
                        Contacter le support pour cette commande
                      </Button>
                    </Stack>
                  </Collapse>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}

// Onglet Fidélité
function FideliteTab({ userId, userProfile }: { userId: string; userProfile: any }) {
  const [transactions, setTransactions] = useState<LoyaltyTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loyaltyPoints = userProfile?.loyaltyPoints || 0;
  const loyaltyTier = userProfile?.loyaltyTier || 'nouveau';
  const totalPointsEarned = userProfile?.totalPointsEarned || 0;

  const tierConfig = LOYALTY_TIERS[loyaltyTier];
  const { nextTier, pointsNeeded } = getPointsToNextTier(totalPointsEarned);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const trans = await getLoyaltyTransactions(userId);
        setTransactions(trans);
      } catch (error: any) {
        console.error('Error loading transactions:', error);

        // Ne pas afficher d'erreur si c'est juste que l'index n'existe pas encore
        // ou qu'il n'y a pas de données
        if (error?.code !== 'failed-precondition') {
          notifications.show({
            title: 'Erreur',
            message: 'Impossible de charger l\'historique',
            color: 'red',
          });
        }
        // Même en cas d'erreur, on met un tableau vide
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [userId]);

  // Calcul du pourcentage de progression vers le niveau suivant
  const progressPercentage = nextTier
    ? ((totalPointsEarned - tierConfig.minPoints) /
        (LOYALTY_TIERS[nextTier].minPoints - tierConfig.minPoints)) *
      100
    : 100;

  return (
    <Stack gap="lg">
      {/* Carte du niveau actuel */}
      <Paper
        p="xl"
        radius="md"
        withBorder
        style={{
          background: `linear-gradient(135deg, ${tierConfig.color}22 0%, ${tierConfig.color}11 100%)`,
          border: `2px solid ${tierConfig.color}`,
        }}
      >
        <Stack gap="md">
          <Group justify="space-between" align="start">
            <div>
              <Group gap="sm" mb="xs">
                <Text size="3rem">{tierConfig.icon}</Text>
                <div>
                  <Title order={2}>{tierConfig.name}</Title>
                  <Text c="dimmed" size="sm">
                    Votre niveau actuel
                  </Text>
                </div>
              </Group>
            </div>
            <Badge
              size="xl"
              variant="filled"
              style={{ backgroundColor: tierConfig.color }}
            >
              {loyaltyPoints} points
            </Badge>
          </Group>

          <Divider />

          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Paper p="md" radius="md" bg="white">
                <Stack gap="xs">
                  <Group gap="xs">
                    <ThemeIcon size="lg" radius="md" color="green">
                      <IconTrendingUp size={20} />
                    </ThemeIcon>
                    <div>
                      <Text size="xs" c="dimmed">
                        Points disponibles
                      </Text>
                      <Text size="xl" fw={700}>
                        {loyaltyPoints}
                      </Text>
                    </div>
                  </Group>
                  <Text size="xs" c="dimmed">
                    = {pointsToEuro(loyaltyPoints).toFixed(2)}€ de réduction
                  </Text>
                </Stack>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Paper p="md" radius="md" bg="white">
                <Stack gap="xs">
                  <Group gap="xs">
                    <ThemeIcon size="lg" radius="md" color="blue">
                      <IconClock size={20} />
                    </ThemeIcon>
                    <div>
                      <Text size="xs" c="dimmed">
                        Points gagnés (total)
                      </Text>
                      <Text size="xl" fw={700}>
                        {totalPointsEarned}
                      </Text>
                    </div>
                  </Group>
                  <Text size="xs" c="dimmed">
                    Depuis votre inscription
                  </Text>
                </Stack>
              </Paper>
            </Grid.Col>
          </Grid>

          {nextTier && (
            <>
              <Divider label="Progression" labelPosition="center" />
              <div>
                <Group justify="space-between" mb="xs">
                  <Text size="sm" fw={500}>
                    Niveau suivant : {LOYALTY_TIERS[nextTier].icon}{' '}
                    {LOYALTY_TIERS[nextTier].name}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {pointsNeeded} points restants
                  </Text>
                </Group>
                <Progress
                  value={progressPercentage}
                  size="lg"
                  radius="md"
                  styles={{
                    bar: {
                      background: `linear-gradient(90deg, ${tierConfig.color}, ${LOYALTY_TIERS[nextTier].color})`,
                    },
                  }}
                />
              </div>
            </>
          )}
        </Stack>
      </Paper>

      {/* Avantages du niveau actuel */}
      <Paper p="xl" radius="md" withBorder>
        <Stack gap="md">
          <Title order={3}>Vos avantages {tierConfig.name}</Title>
          <Divider />
          <List spacing="sm" icon={<IconGift size={18} color="green" />}>
            {tierConfig.benefits.map((benefit, index) => (
              <List.Item key={index}>
                <Text>{benefit}</Text>
              </List.Item>
            ))}
          </List>
        </Stack>
      </Paper>

      {/* Historique des transactions */}
      <Paper p="xl" radius="md" withBorder>
        <Stack gap="md">
          <Title order={3}>Historique de vos points</Title>
          <Divider />

          {transactions.length === 0 ? (
            <Text c="dimmed" ta="center" py="xl">
              Aucune transaction pour le moment
            </Text>
          ) : (
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Description</Table.Th>
                  <Table.Th style={{ textAlign: 'right' }}>Points</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {transactions.map((transaction) => (
                  <Table.Tr key={transaction.id}>
                    <Table.Td>
                      <Text size="sm">
                        {new Date(
                          transaction.createdAt?.toDate
                            ? transaction.createdAt.toDate()
                            : transaction.createdAt
                        ).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm">{transaction.description}</Text>
                    </Table.Td>
                    <Table.Td style={{ textAlign: 'right' }}>
                      <Badge
                        color={transaction.type === 'earn' ? 'green' : 'orange'}
                        variant="light"
                      >
                        {transaction.type === 'earn' ? '+' : '-'}
                        {Math.abs(transaction.points)} pts
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}

// Onglet Paramètres
function ParametresTab({ signOut }: { signOut: () => void }) {
  const { user, userProfile } = useAuth();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleteOpened, { open: openDelete, close: closeDelete }] = useDisclosure(false);
  const [loading, setLoading] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(false);

  const form = useForm({
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validate: {
      currentPassword: (value) =>
        value.length < 6 ? 'Mot de passe requis' : null,
      newPassword: (value) =>
        value.length < 6
          ? 'Le mot de passe doit contenir au moins 6 caractères'
          : null,
      confirmPassword: (value, values) =>
        value !== values.newPassword
          ? 'Les mots de passe ne correspondent pas'
          : null,
    },
  });

  const preferencesForm = useForm({
    initialValues: {
      emailNewsletter: userProfile?.preferences?.emailNewsletter ?? true,
      emailPromotions: userProfile?.preferences?.emailPromotions ?? true,
      emailNewProducts: userProfile?.preferences?.emailNewProducts ?? true,
      smsNotifications: userProfile?.preferences?.smsNotifications ?? false,
    },
  });

  // Recharger les préférences si le profil change
  useEffect(() => {
    if (userProfile?.preferences) {
      preferencesForm.setValues({
        emailNewsletter: userProfile.preferences.emailNewsletter ?? true,
        emailPromotions: userProfile.preferences.emailPromotions ?? true,
        emailNewProducts: userProfile.preferences.emailNewProducts ?? true,
        smsNotifications: userProfile.preferences.smsNotifications ?? false,
      });
    }
  }, [userProfile]);

  const handleChangePassword = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const { updatePassword, EmailAuthProvider, reauthenticateWithCredential } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebase');

      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('Utilisateur non connecté');
      }

      // Ré-authentifier l'utilisateur
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        values.currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);

      // Changer le mot de passe
      await updatePassword(currentUser, values.newPassword);

      notifications.show({
        title: 'Mot de passe modifié',
        message: 'Votre mot de passe a été modifié avec succès',
        color: 'green',
      });

      form.reset();
      close();
    } catch (error: any) {
      console.error('Error changing password:', error);
      let errorMessage = 'Impossible de modifier le mot de passe';

      if (error.code === 'auth/wrong-password') {
        errorMessage = 'Mot de passe actuel incorrect';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Le nouveau mot de passe est trop faible';
      }

      notifications.show({
        title: 'Erreur',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePreferences = async (values: typeof preferencesForm.values) => {
    setPreferencesLoading(true);
    try {
      await updateUserProfile(user!.uid, {
        preferences: values,
      });

      notifications.show({
        title: 'Préférences enregistrées',
        message: 'Vos préférences de communication ont été mises à jour',
        color: 'green',
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de mettre à jour vos préférences',
        color: 'red',
      });
    } finally {
      setPreferencesLoading(false);
    }
  };

  const handleDeleteAccount = async (confirmEmail: string) => {
    if (confirmEmail !== user?.email) {
      notifications.show({
        title: 'Erreur',
        message: 'L\'email de confirmation ne correspond pas',
        color: 'red',
      });
      return;
    }

    setLoading(true);
    try {
      const { deleteUser } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebase');
      const { doc, deleteDoc } = await import('firebase/firestore');

      // Supprimer le profil utilisateur de Firestore
      const userRef = doc(db, 'users', user!.uid);
      await deleteDoc(userRef);

      // Supprimer le compte Firebase Auth
      const currentUser = auth.currentUser;
      if (currentUser) {
        await deleteUser(currentUser);
      }

      notifications.show({
        title: 'Compte supprimé',
        message: 'Votre compte a été supprimé définitivement',
        color: 'green',
      });

      // Rediriger vers la page d'accueil
      window.location.href = '/';
    } catch (error: any) {
      console.error('Error deleting account:', error);
      let errorMessage = 'Impossible de supprimer le compte';

      if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'Veuillez vous reconnecter puis réessayer';
      }

      notifications.show({
        title: 'Erreur',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setLoading(false);
      closeDelete();
    }
  };

  return (
    <Stack gap="md">
      {/* Préférences de communication */}
      <Paper p="xl" radius="md" withBorder>
        <Stack gap="md">
          <Group justify="space-between">
            <div>
              <Title order={3}>Préférences de communication</Title>
              <Text size="sm" c="dimmed" mt="xs">
                Gérez vos préférences de notification et d'email
              </Text>
            </div>
            <IconMail size={24} color="var(--mantine-color-blue-6)" />
          </Group>
          <Divider />

          <form onSubmit={preferencesForm.onSubmit(handleUpdatePreferences)}>
            <Stack gap="lg">
              <Switch
                label="Newsletter hebdomadaire"
                description="Recevez notre newsletter avec nos nouveautés et conseils CBD"
                {...preferencesForm.getInputProps('emailNewsletter', { type: 'checkbox' })}
              />

              <Switch
                label="Promotions et offres spéciales"
                description="Soyez informé en priorité de nos promotions exclusives"
                {...preferencesForm.getInputProps('emailPromotions', { type: 'checkbox' })}
              />

              <Switch
                label="Nouveaux produits"
                description="Découvrez en avant-première nos nouveaux produits"
                {...preferencesForm.getInputProps('emailNewProducts', { type: 'checkbox' })}
              />

              <Switch
                label="Notifications SMS"
                description="Recevez des notifications par SMS pour vos commandes (nécessite un numéro)"
                disabled={!userProfile?.phone}
                {...preferencesForm.getInputProps('smsNotifications', { type: 'checkbox' })}
              />

              {!userProfile?.phone && (
                <Alert icon={<IconBell size={16} />} color="blue" variant="light">
                  Ajoutez votre numéro de téléphone dans votre profil pour activer les notifications SMS
                </Alert>
              )}

              <Group justify="flex-end">
                <LoadingButton type="submit" loading={preferencesLoading}>
                  Enregistrer les préférences
                </LoadingButton>
              </Group>
            </Stack>
          </form>
        </Stack>
      </Paper>

      {/* Sécurité */}
      <Paper p="xl" radius="md" withBorder>
        <Stack gap="md">
          <Title order={3}>Sécurité</Title>
          <Divider />
          <Button
            variant="light"
            color="blue"
            leftSection={<IconEdit size={16} />}
            onClick={open}
          >
            Changer mon mot de passe
          </Button>
        </Stack>
      </Paper>

      {/* Compte */}
      <Paper p="xl" radius="md" withBorder>
        <Stack gap="md">
          <Title order={3}>Compte</Title>
          <Divider />
          <Button variant="light" color="red" onClick={() => signOut()}>
            Se déconnecter
          </Button>
        </Stack>
      </Paper>

      {/* Zone dangereuse */}
      <Paper
        p="xl"
        radius="md"
        withBorder
        style={{
          borderColor: 'var(--mantine-color-red-6)',
          background: 'rgba(250, 82, 82, 0.03)',
        }}
      >
        <Stack gap="md">
          <Group>
            <IconAlertTriangle size={24} color="var(--mantine-color-red-6)" />
            <Title order={3} c="red">
              Zone dangereuse
            </Title>
          </Group>
          <Divider />

          <Alert icon={<IconAlertTriangle size={16} />} color="red" variant="light">
            <Text size="sm" fw={600} mb="xs">
              Attention : Cette action est irréversible
            </Text>
            <Text size="sm">
              La suppression de votre compte entraînera la perte définitive de toutes vos données :
              historique de commandes, points de fidélité, adresses enregistrées, etc.
            </Text>
          </Alert>

          <Button
            variant="light"
            color="red"
            leftSection={<IconUserX size={16} />}
            onClick={openDelete}
          >
            Supprimer définitivement mon compte
          </Button>
        </Stack>
      </Paper>

      {/* Modal changement de mot de passe */}
      <Modal opened={opened} onClose={close} title="Changer mon mot de passe" size="md">
        <form onSubmit={form.onSubmit(handleChangePassword)}>
          <Stack gap="md">
            <PasswordInput
              label="Mot de passe actuel"
              placeholder="Votre mot de passe actuel"
              required
              {...form.getInputProps('currentPassword')}
            />
            <PasswordInput
              label="Nouveau mot de passe"
              placeholder="Minimum 6 caractères"
              required
              {...form.getInputProps('newPassword')}
            />
            <PasswordInput
              label="Confirmer le nouveau mot de passe"
              placeholder="Retapez votre nouveau mot de passe"
              required
              {...form.getInputProps('confirmPassword')}
            />
            <Group justify="flex-end">
              <Button variant="subtle" onClick={close} disabled={loading}>
                Annuler
              </Button>
              <LoadingButton type="submit" loading={loading}>
                Modifier
              </LoadingButton>
            </Group>
          </Stack>
        </form>
      </Modal>

      {/* Modal suppression du compte */}
      <Modal
        opened={deleteOpened}
        onClose={closeDelete}
        title="Supprimer définitivement mon compte"
        size="md"
      >
        <Stack gap="md">
          <Alert icon={<IconAlertTriangle size={16} />} color="red">
            <Text size="sm" fw={600} mb="xs">
              ⚠️ Cette action est irréversible !
            </Text>
            <Text size="sm">
              Toutes vos données seront définitivement supprimées et ne pourront pas être récupérées.
            </Text>
          </Alert>

          <Text size="sm">
            Pour confirmer la suppression de votre compte, veuillez saisir votre adresse email :
          </Text>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const confirmEmail = formData.get('confirmEmail') as string;
              handleDeleteAccount(confirmEmail);
            }}
          >
            <Stack gap="md">
              <TextInput
                name="confirmEmail"
                label="Confirmez votre email"
                placeholder={user?.email || ''}
                required
              />

              <Group justify="flex-end">
                <Button variant="subtle" onClick={closeDelete} disabled={loading}>
                  Annuler
                </Button>
                <LoadingButton type="submit" color="red" loading={loading}>
                  Supprimer mon compte
                </LoadingButton>
              </Group>
            </Stack>
          </form>
        </Stack>
      </Modal>
    </Stack>
  );
}
