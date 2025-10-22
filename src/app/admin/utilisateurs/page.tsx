'use client';

import { useState, useEffect } from 'react';
import {
  Title,
  Text,
  Stack,
  Table,
  Badge,
  ActionIcon,
  Modal,
  Tabs,
  Paper,
  Group,
  Loader,
  Center,
  TextInput,
  Select,
  Card,
  Grid,
  Divider,
  List,
  Switch,
  Avatar,
  Box,
  ThemeIcon,
} from '@mantine/core';
import {
  IconEye,
  IconSearch,
  IconUser,
  IconMail,
  IconMapPin,
  IconGift,
  IconSettings,
  IconCheck,
  IconX,
  IconTrendingUp,
  IconClock,
  IconShoppingBag,
  IconTruck,
  IconRocket,
} from '@tabler/icons-react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useDisclosure } from '@mantine/hooks';
import { LOYALTY_TIERS } from '@/lib/services/loyalty.service';
import { getUserAddresses, type Address } from '@/lib/services/addresses.service';
import { getLoyaltyTransactions } from '@/lib/services/loyalty.service';
import type { LoyaltyTransaction } from '@/types';

interface UserData {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string; // Deprecated
  phone?: string;
  role?: string;
  loyaltyPoints?: number;
  loyaltyTier?: string;
  totalPointsEarned?: number;
  createdAt?: any;
  preferences?: {
    emailNewsletter?: boolean;
    emailPromotions?: boolean;
    emailNewProducts?: boolean;
    smsNotifications?: boolean;
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [userAddresses, setUserAddresses] = useState<Address[]>([]);
  const [userTransactions, setUserTransactions] = useState<LoyaltyTransaction[]>([]);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [opened, { open, close }] = useDisclosure(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);

      const usersData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as UserData[];

      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const openUserDetails = async (user: UserData) => {
    setSelectedUser(user);
    setModalLoading(true);
    open();

    try {
      // Charger les adresses
      const addresses = await getUserAddresses(user.id);
      setUserAddresses(addresses);

      // Charger les transactions de fidélité
      const transactions = await getLoyaltyTransactions(user.id);
      setUserTransactions(transactions);

      // Charger les commandes
      const ordersRef = collection(db, 'orders');
      const q = query(
        ordersRef,
        where('userId', '==', user.id),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const ordersData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUserOrders(ordersData);
    } catch (error) {
      console.error('Error loading user details:', error);
    } finally {
      setModalLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    const matchesSearch =
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      fullName.toLowerCase().includes(search.toLowerCase()) ||
      user.displayName?.toLowerCase().includes(search.toLowerCase());

    const matchesTier = tierFilter ? user.loyaltyTier === tierFilter : true;

    return matchesSearch && matchesTier;
  });

  const tierConfig = selectedUser
    ? LOYALTY_TIERS[selectedUser.loyaltyTier as keyof typeof LOYALTY_TIERS] ||
      LOYALTY_TIERS.nouveau
    : LOYALTY_TIERS.nouveau;

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Stack gap="xl">
      <div>
        <Title order={1}>Gestion des utilisateurs</Title>
        <Text c="dimmed" size="lg" mt="xs">
          {users.length} utilisateur{users.length > 1 ? 's' : ''} enregistré
          {users.length > 1 ? 's' : ''}
        </Text>
      </div>

      {/* Statistiques rapides */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Paper p="md" radius="md" withBorder>
            <Group gap="xs">
              <ThemeIcon size="lg" radius="md" color="blue">
                <IconUser size={20} />
              </ThemeIcon>
              <div>
                <Text size="xs" c="dimmed">
                  Total utilisateurs
                </Text>
                <Text size="xl" fw={700}>
                  {users.length}
                </Text>
              </div>
            </Group>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Paper p="md" radius="md" withBorder>
            <Group gap="xs">
              <ThemeIcon size="lg" radius="md" color="green">
                <IconGift size={20} />
              </ThemeIcon>
              <div>
                <Text size="xs" c="dimmed">
                  Niv. Platine
                </Text>
                <Text size="xl" fw={700}>
                  {users.filter((u) => u.loyaltyTier === 'platinum').length}
                </Text>
              </div>
            </Group>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Paper p="md" radius="md" withBorder>
            <Group gap="xs">
              <ThemeIcon size="lg" radius="md" color="orange">
                <IconTrendingUp size={20} />
              </ThemeIcon>
              <div>
                <Text size="xs" c="dimmed">
                  Points totaux
                </Text>
                <Text size="xl" fw={700}>
                  {users.reduce((sum, u) => sum + (u.loyaltyPoints || 0), 0)}
                </Text>
              </div>
            </Group>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Paper p="md" radius="md" withBorder>
            <Group gap="xs">
              <ThemeIcon size="lg" radius="md" color="purple">
                <IconMail size={20} />
              </ThemeIcon>
              <div>
                <Text size="xs" c="dimmed">
                  Newsletter
                </Text>
                <Text size="xl" fw={700}>
                  {
                    users.filter((u) => u.preferences?.emailNewsletter !== false)
                      .length
                  }
                </Text>
              </div>
            </Group>
          </Paper>
        </Grid.Col>
      </Grid>

      {/* Filtres */}
      <Group>
        <TextInput
          placeholder="Rechercher par email ou nom..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
        <Select
          placeholder="Tous les niveaux"
          value={tierFilter}
          onChange={setTierFilter}
          data={[
            { value: 'nouveau', label: '🌱 Nouveau' },
            { value: 'bronze', label: '🥉 Bronze' },
            { value: 'silver', label: '🥈 Argent' },
            { value: 'gold', label: '🥇 Or' },
            { value: 'platinum', label: '💎 Platine' },
          ]}
          clearable
          style={{ width: 200 }}
        />
      </Group>

      {/* Table des utilisateurs */}
      <Paper radius="md" withBorder>
        <Table highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Utilisateur</Table.Th>
              <Table.Th>Niveau</Table.Th>
              <Table.Th>Points</Table.Th>
              <Table.Th>Newsletter</Table.Th>
              <Table.Th>Promotions</Table.Th>
              <Table.Th>Inscription</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredUsers.map((user) => {
              const tier =
                LOYALTY_TIERS[user.loyaltyTier as keyof typeof LOYALTY_TIERS] ||
                LOYALTY_TIERS.nouveau;

              return (
                <Table.Tr key={user.id}>
                  <Table.Td>
                    <Group gap="sm">
                      <Avatar color="greenCBD" radius="xl">
                        <IconUser size={20} />
                      </Avatar>
                      <div>
                        <Text fw={500} size="sm">
                          {user.firstName || user.lastName
                            ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                            : user.displayName || 'Sans nom'}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {user.email}
                        </Text>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      variant="light"
                      style={{ backgroundColor: tier.color + '22', color: tier.color }}
                    >
                      {tier.icon} {tier.name}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text fw={600}>{user.loyaltyPoints || 0} pts</Text>
                  </Table.Td>
                  <Table.Td>
                    {user.preferences?.emailNewsletter !== false ? (
                      <IconCheck size={18} color="green" />
                    ) : (
                      <IconX size={18} color="red" />
                    )}
                  </Table.Td>
                  <Table.Td>
                    {user.preferences?.emailPromotions !== false ? (
                      <IconCheck size={18} color="green" />
                    ) : (
                      <IconX size={18} color="red" />
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {user.createdAt
                        ? new Date(
                            user.createdAt?.toDate
                              ? user.createdAt.toDate()
                              : user.createdAt
                          ).toLocaleDateString('fr-FR')
                        : '-'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <ActionIcon
                      variant="light"
                      color="blue"
                      onClick={() => openUserDetails(user)}
                    >
                      <IconEye size={18} />
                    </ActionIcon>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>

        {filteredUsers.length === 0 && (
          <Text c="dimmed" ta="center" py="xl">
            Aucun utilisateur trouvé
          </Text>
        )}
      </Paper>

      {/* Modal détails utilisateur */}
      <Modal
        opened={opened}
        onClose={close}
        title={
          <Group>
            <Avatar color="greenCBD" radius="xl">
              <IconUser size={24} />
            </Avatar>
            <div>
              <Text fw={600}>
                {selectedUser?.firstName || selectedUser?.lastName
                  ? `${selectedUser.firstName || ''} ${selectedUser.lastName || ''}`.trim()
                  : selectedUser?.displayName || 'Sans nom'}
              </Text>
              <Text size="xs" c="dimmed">
                {selectedUser?.email}
              </Text>
            </div>
          </Group>
        }
        size="xl"
      >
        {modalLoading ? (
          <Center py="xl">
            <Loader size="lg" />
          </Center>
        ) : (
          <Tabs defaultValue="infos">
            <Tabs.List>
              <Tabs.Tab value="infos" leftSection={<IconUser size={16} />}>
                Informations
              </Tabs.Tab>
              <Tabs.Tab value="preferences" leftSection={<IconSettings size={16} />}>
                Préférences
              </Tabs.Tab>
              <Tabs.Tab value="addresses" leftSection={<IconMapPin size={16} />}>
                Adresses ({userAddresses.length})
              </Tabs.Tab>
              <Tabs.Tab value="orders" leftSection={<IconShoppingBag size={16} />}>
                Commandes ({userOrders.length})
              </Tabs.Tab>
              <Tabs.Tab value="loyalty" leftSection={<IconGift size={16} />}>
                Fidélité
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="infos" pt="md">
              <Stack gap="md">
                <Grid>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Prénom
                    </Text>
                    <Text fw={500}>{selectedUser?.firstName || 'Non renseigné'}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Nom
                    </Text>
                    <Text fw={500}>{selectedUser?.lastName || 'Non renseigné'}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Email
                    </Text>
                    <Text fw={500}>{selectedUser?.email}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Téléphone
                    </Text>
                    <Text fw={500}>{selectedUser?.phone || 'Non renseigné'}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Rôle
                    </Text>
                    <Badge color={selectedUser?.role === 'admin' ? 'red' : 'gray'}>
                      {selectedUser?.role || 'client'}
                    </Badge>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="dimmed">
                      Membre depuis
                    </Text>
                    <Text fw={500}>
                      {selectedUser?.createdAt
                        ? new Date(
                            selectedUser.createdAt?.toDate
                              ? selectedUser.createdAt.toDate()
                              : selectedUser.createdAt
                          ).toLocaleDateString('fr-FR')
                        : '-'}
                    </Text>
                  </Grid.Col>
                </Grid>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="preferences" pt="md">
              <Stack gap="md">
                <Paper p="md" radius="md" withBorder>
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <div>
                        <Text fw={500}>Newsletter hebdomadaire</Text>
                        <Text size="xs" c="dimmed">
                          Nouveautés et conseils CBD
                        </Text>
                      </div>
                      {selectedUser?.preferences?.emailNewsletter !== false ? (
                        <Badge color="green">Activé</Badge>
                      ) : (
                        <Badge color="red">Désactivé</Badge>
                      )}
                    </Group>
                  </Stack>
                </Paper>

                <Paper p="md" radius="md" withBorder>
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <div>
                        <Text fw={500}>Promotions et offres spéciales</Text>
                        <Text size="xs" c="dimmed">
                          Être informé en priorité
                        </Text>
                      </div>
                      {selectedUser?.preferences?.emailPromotions !== false ? (
                        <Badge color="green">Activé</Badge>
                      ) : (
                        <Badge color="red">Désactivé</Badge>
                      )}
                    </Group>
                  </Stack>
                </Paper>

                <Paper p="md" radius="md" withBorder>
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <div>
                        <Text fw={500}>Nouveaux produits</Text>
                        <Text size="xs" c="dimmed">
                          Découvrir en avant-première
                        </Text>
                      </div>
                      {selectedUser?.preferences?.emailNewProducts !== false ? (
                        <Badge color="green">Activé</Badge>
                      ) : (
                        <Badge color="red">Désactivé</Badge>
                      )}
                    </Group>
                  </Stack>
                </Paper>

                <Paper p="md" radius="md" withBorder>
                  <Stack gap="sm">
                    <Group justify="space-between">
                      <div>
                        <Text fw={500}>Notifications SMS</Text>
                        <Text size="xs" c="dimmed">
                          Alertes par SMS
                        </Text>
                      </div>
                      {selectedUser?.preferences?.smsNotifications ? (
                        <Badge color="green">Activé</Badge>
                      ) : (
                        <Badge color="gray">Désactivé</Badge>
                      )}
                    </Group>
                  </Stack>
                </Paper>
              </Stack>
            </Tabs.Panel>

            <Tabs.Panel value="addresses" pt="md">
              {userAddresses.length === 0 ? (
                <Text c="dimmed" ta="center" py="xl">
                  Aucune adresse enregistrée
                </Text>
              ) : (
                <Stack gap="md">
                  {userAddresses.map((address) => (
                    <Paper key={address.id} p="md" radius="md" withBorder>
                      <Stack gap="xs">
                        <Group justify="space-between">
                          <Text fw={600}>{address.label}</Text>
                          {address.isDefault && (
                            <Badge color="greenCBD">Par défaut</Badge>
                          )}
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
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Tabs.Panel>

            <Tabs.Panel value="orders" pt="md">
              {userOrders.length === 0 ? (
                <Text c="dimmed" ta="center" py="xl">
                  Aucune commande
                </Text>
              ) : (
                <Stack gap="md">
                  {userOrders.map((order) => {
                    const statusConfig = {
                      pending: { color: 'yellow', label: 'En attente' },
                      processing: { color: 'blue', label: 'En cours' },
                      shipped: { color: 'cyan', label: 'Expédiée' },
                      delivered: { color: 'green', label: 'Livrée' },
                      cancelled: { color: 'red', label: 'Annulée' },
                    };

                    const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending;

                    return (
                      <Paper key={order.id} p="lg" radius="md" withBorder>
                        <Stack gap="md">
                          <Group justify="space-between">
                            <div>
                              <Text fw={700} size="lg">
                                Commande #{order.id.slice(0, 8).toUpperCase()}
                              </Text>
                              <Text size="sm" c="dimmed">
                                Passée le {new Date(order.createdAt?.toDate ? order.createdAt.toDate() : order.createdAt).toLocaleDateString('fr-FR', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </Text>
                            </div>
                            <Badge color={status.color} size="lg">
                              {status.label}
                            </Badge>
                          </Group>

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

                          {/* Mode de livraison */}
                          <div>
                            <Text size="sm" fw={600} c="dimmed" mb="xs">
                              Livraison :
                            </Text>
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

                            {order.deliveryMethod === 'relay' && order.shippingAddress?.relayPointName && (
                              <Paper p="xs" mb="xs" style={{ background: '#f0f8ff', border: '1px solid #4dabf7' }}>
                                <Text size="xs" fw={600} c="blue">Point relais sélectionné :</Text>
                                <Text size="xs">{order.shippingAddress.relayPointName}</Text>
                              </Paper>
                            )}
                          </div>

                          <Divider />

                          {/* Adresse de livraison */}
                          {order.shippingAddress && (
                            <div>
                              <Text size="sm" fw={600} c="dimmed" mb="xs">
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

                          {/* Total */}
                          <Group justify="space-between">
                            <Text fw={600}>Total</Text>
                            <Text fw={700} size="xl" c="greenCBD">
                              {order.total?.toFixed(2)} €
                            </Text>
                          </Group>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              )}
            </Tabs.Panel>

            <Tabs.Panel value="loyalty" pt="md">
              <Stack gap="lg">
                {/* Carte du niveau */}
                <Paper
                  p="xl"
                  radius="md"
                  style={{
                    background: `linear-gradient(135deg, ${tierConfig.color}22 0%, ${tierConfig.color}11 100%)`,
                    border: `2px solid ${tierConfig.color}`,
                  }}
                >
                  <Group justify="space-between">
                    <Group>
                      <Text size="3rem">{tierConfig.icon}</Text>
                      <div>
                        <Text fw={700} size="xl">
                          {tierConfig.name}
                        </Text>
                        <Text c="dimmed" size="sm">
                          Niveau actuel
                        </Text>
                      </div>
                    </Group>
                    <div>
                      <Text fw={700} size="2rem" c={tierConfig.color}>
                        {selectedUser?.loyaltyPoints || 0}
                      </Text>
                      <Text c="dimmed" size="xs" ta="center">
                        points
                      </Text>
                    </div>
                  </Group>

                  <Divider my="md" />

                  <Grid>
                    <Grid.Col span={6}>
                      <Paper p="sm" radius="md" bg="white">
                        <Group gap="xs">
                          <ThemeIcon size="md" radius="md" color="green">
                            <IconTrendingUp size={16} />
                          </ThemeIcon>
                          <div>
                            <Text size="xs" c="dimmed">
                              Total gagné
                            </Text>
                            <Text fw={600}>
                              {selectedUser?.totalPointsEarned || 0} pts
                            </Text>
                          </div>
                        </Group>
                      </Paper>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Paper p="sm" radius="md" bg="white">
                        <Group gap="xs">
                          <ThemeIcon size="md" radius="md" color="blue">
                            <IconClock size={16} />
                          </ThemeIcon>
                          <div>
                            <Text size="xs" c="dimmed">
                              Transactions
                            </Text>
                            <Text fw={600}>{userTransactions.length}</Text>
                          </div>
                        </Group>
                      </Paper>
                    </Grid.Col>
                  </Grid>
                </Paper>

                {/* Avantages */}
                <Paper p="md" radius="md" withBorder>
                  <Text fw={600} mb="sm">
                    Avantages {tierConfig.name}
                  </Text>
                  <List spacing="xs" size="sm">
                    {tierConfig.benefits.map((benefit, index) => (
                      <List.Item key={index}>{benefit}</List.Item>
                    ))}
                  </List>
                </Paper>

                {/* Historique */}
                <Paper p="md" radius="md" withBorder>
                  <Text fw={600} mb="sm">
                    Dernières transactions
                  </Text>
                  {userTransactions.length === 0 ? (
                    <Text c="dimmed" ta="center" py="md">
                      Aucune transaction
                    </Text>
                  ) : (
                    <Stack gap="xs">
                      {userTransactions.slice(0, 10).map((transaction) => (
                        <Group key={transaction.id} justify="space-between" p="xs">
                          <div>
                            <Text size="sm">{transaction.description}</Text>
                            <Text size="xs" c="dimmed">
                              {new Date(
                                transaction.createdAt?.toDate
                                  ? transaction.createdAt.toDate()
                                  : transaction.createdAt
                              ).toLocaleDateString('fr-FR')}
                            </Text>
                          </div>
                          <Badge
                            color={transaction.type === 'earn' ? 'green' : 'orange'}
                          >
                            {transaction.type === 'earn' ? '+' : '-'}
                            {Math.abs(transaction.points)} pts
                          </Badge>
                        </Group>
                      ))}
                    </Stack>
                  )}
                </Paper>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        )}
      </Modal>
    </Stack>
  );
}
