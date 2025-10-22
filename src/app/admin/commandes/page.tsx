'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  Title,
  Text,
  Stack,
  Group,
  Badge,
  ActionIcon,
  Select,
  TextInput,
  Modal,
  Loader,
  Center,
  NumberInput,
  Paper,
  Divider,
  Grid,
  Button,
  Timeline,
  Textarea,
  Radio,
  Collapse,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconSearch,
  IconEye,
  IconTruck,
  IconCheck,
  IconTestPipe,
  IconPlus,
  IconMapPin,
  IconRocket,
  IconX,
  IconPackage,
  IconClock,
  IconCircleCheck,
  IconAlertCircle,
  IconEdit,
} from '@tabler/icons-react';
import { Order, OrderStatus, Product, CartItem, UserProfile } from '@/types';
import { useOrders } from '@/lib/hooks/useOrders';
import {
  updateOrderStatus,
  createOrder,
  updateOrderTracking,
  updateOrderStatusWithHistory,
  cancelOrder as cancelOrderService,
  updateOrder,
} from '@/lib/services/orders.service';
import {
  sendStatusChangeEmail,
  sendTrackingEmail,
  sendDeliveryConfirmationEmail,
} from '@/lib/services/email.service';
import { useProducts } from '@/lib/hooks/useProducts';
import { useAuth } from '@/lib/AuthContext';
import { addLoyaltyPoints, deductLoyaltyPoints } from '@/lib/services/loyalty.service';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function AdminCommandesPage() {
  const { orders, loading } = useOrders();
  const { products } = useProducts();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [opened, { open, close }] = useDisclosure(false);
  const [testOrderOpened, { open: openTestOrder, close: closeTestOrder }] = useDisclosure(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('tous');

  // États pour la gestion du suivi et des statuts
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [updatingTracking, setUpdatingTracking] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // États pour la modification de commande
  const [editingAddress, setEditingAddress] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState(false);
  const [editedAddress, setEditedAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
    phone: '',
  });
  const [editedDeliveryMethod, setEditedDeliveryMethod] = useState<'home' | 'relay' | 'express'>('home');

  // États pour la commande de test
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<{ productId: string; quantity: number }[]>([
    { productId: '', quantity: 1 },
  ]);
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    postalCode: '',
    country: 'France',
    phone: '',
  });
  const [creatingOrder, setCreatingOrder] = useState(false);

  // Charger les utilisateurs au montage
  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const usersRef = collection(db, 'users');
        const snapshot = await getDocs(query(usersRef));
        const usersData = snapshot.docs.map((doc) => ({
          uid: doc.id,
          ...doc.data(),
        })) as UserProfile[];
        setUsers(usersData);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        setLoadingUsers(false);
      }
    };
    loadUsers();
  }, []);

  const getStatusLabel = (status: OrderStatus) => {
    const labels: Record<OrderStatus, string> = {
      pending: 'En attente',
      processing: 'En cours',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
    };
    return labels[status];
  };

  const getStatusColor = (status: OrderStatus) => {
    const colors: Record<OrderStatus, string> = {
      pending: 'orange',
      processing: 'blue',
      shipped: 'cyan',
      delivered: 'green',
      cancelled: 'red',
    };
    return colors[status];
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'tous' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setTrackingNumber(order.trackingNumber || '');
    setTrackingUrl(order.trackingUrl || '');
    setCancelReason('');
    setEditedAddress({
      street: order.shippingAddress.street,
      city: order.shippingAddress.city,
      postalCode: order.shippingAddress.postalCode,
      country: order.shippingAddress.country,
      phone: order.shippingAddress.phone,
    });
    setEditedDeliveryMethod(order.deliveryMethod);
    setEditingAddress(false);
    setEditingDelivery(false);
    open();
  };

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      notifications.show({
        title: 'Statut mis à jour',
        message: `La commande a été marquée comme "${getStatusLabel(newStatus)}"`,
        color: 'green',
      });
      window.location.reload();
    } catch (error) {
      console.error('Error updating order status:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la mise à jour',
        color: 'red',
      });
    }
  };

  const handleUpdateStatusWithHistory = async (orderId: string, newStatus: OrderStatus, note?: string) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order) {
        throw new Error('Commande introuvable');
      }

      await updateOrderStatusWithHistory(orderId, newStatus, note);

      // Envoyer l'email de changement de statut
      try {
        await sendStatusChangeEmail(order, newStatus, note);
      } catch (emailError) {
        console.error('Error sending status change email:', emailError);
        // Continue même si l'email ne part pas
      }

      // Envoyer l'email de confirmation de livraison si applicable
      if (newStatus === 'delivered') {
        try {
          await sendDeliveryConfirmationEmail(order);
        } catch (emailError) {
          console.error('Error sending delivery confirmation email:', emailError);
        }
      }

      notifications.show({
        title: 'Statut mis à jour',
        message: `La commande a été marquée comme "${getStatusLabel(newStatus)}" et un email a été envoyé au client`,
        color: 'green',
      });
      window.location.reload();
    } catch (error) {
      console.error('Error updating order status:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la mise à jour',
        color: 'red',
      });
    }
  };

  const handleSaveTracking = async () => {
    if (!selectedOrder || !trackingNumber.trim()) {
      notifications.show({
        title: 'Erreur',
        message: 'Veuillez saisir un numéro de suivi',
        color: 'red',
      });
      return;
    }

    setUpdatingTracking(true);
    try {
      await updateOrderTracking(selectedOrder.id, trackingNumber.trim(), trackingUrl.trim() || undefined);

      // Envoyer l'email avec le numéro de suivi
      try {
        await sendTrackingEmail(selectedOrder, trackingNumber.trim(), trackingUrl.trim() || undefined);
      } catch (emailError) {
        console.error('Error sending tracking email:', emailError);
        // Continue même si l'email ne part pas
      }

      notifications.show({
        title: 'Suivi enregistré',
        message: 'Le numéro de suivi a été enregistré et un email a été envoyé au client',
        color: 'green',
      });
      window.location.reload();
    } catch (error) {
      console.error('Error updating tracking:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de l\'enregistrement',
        color: 'red',
      });
    } finally {
      setUpdatingTracking(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;

    if (!cancelReason.trim()) {
      notifications.show({
        title: 'Erreur',
        message: 'Veuillez indiquer une raison d\'annulation',
        color: 'red',
      });
      return;
    }

    setCancelling(true);
    try {
      await cancelOrderService(selectedOrder.id, cancelReason.trim());

      // Si la commande a un userId, rembourser les points de fidélité
      if (selectedOrder.userId) {
        const pointsToRefund = Math.floor(selectedOrder.total);
        await deductLoyaltyPoints(
          selectedOrder.userId,
          pointsToRefund,
          selectedOrder.id,
          `Remboursement - Commande #${selectedOrder.id.slice(0, 8)} annulée`
        );
      }

      // Envoyer l'email d'annulation
      try {
        await sendStatusChangeEmail(selectedOrder, 'cancelled', cancelReason.trim());
      } catch (emailError) {
        console.error('Error sending cancellation email:', emailError);
        // Continue même si l'email ne part pas
      }

      notifications.show({
        title: 'Commande annulée',
        message: 'La commande a été annulée, les points remboursés et un email a été envoyé au client',
        color: 'green',
      });
      close();
      window.location.reload();
    } catch (error: any) {
      console.error('Error cancelling order:', error);
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Une erreur est survenue lors de l\'annulation',
        color: 'red',
      });
    } finally {
      setCancelling(false);
    }
  };

  const handleUpdateAddress = async () => {
    if (!selectedOrder) return;

    if (!editedAddress.street || !editedAddress.city || !editedAddress.postalCode || !editedAddress.phone) {
      notifications.show({
        title: 'Erreur',
        message: 'Tous les champs sont requis',
        color: 'red',
      });
      return;
    }

    setUpdatingOrder(true);
    try {
      await updateOrder(selectedOrder.id, {
        shippingAddress: editedAddress,
      });
      notifications.show({
        title: 'Adresse modifiée',
        message: 'L\'adresse de livraison a été mise à jour',
        color: 'green',
      });
      setEditingAddress(false);
      window.location.reload();
    } catch (error) {
      console.error('Error updating address:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la mise à jour',
        color: 'red',
      });
    } finally {
      setUpdatingOrder(false);
    }
  };

  const handleUpdateDeliveryMethod = async () => {
    if (!selectedOrder) return;

    setUpdatingOrder(true);
    try {
      await updateOrder(selectedOrder.id, {
        deliveryMethod: editedDeliveryMethod,
      });
      notifications.show({
        title: 'Mode de livraison modifié',
        message: 'Le mode de livraison a été mis à jour',
        color: 'green',
      });
      setEditingDelivery(false);
      window.location.reload();
    } catch (error) {
      console.error('Error updating delivery method:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la mise à jour',
        color: 'red',
      });
    } finally {
      setUpdatingOrder(false);
    }
  };

  const handleCreateTestOrder = async () => {
    // Validation
    if (!selectedUserId) {
      notifications.show({
        title: 'Erreur',
        message: 'Veuillez sélectionner un utilisateur',
        color: 'red',
      });
      return;
    }

    const validProducts = selectedProducts.filter((p) => p.productId && p.quantity > 0);
    if (validProducts.length === 0) {
      notifications.show({
        title: 'Erreur',
        message: 'Veuillez sélectionner au moins un produit',
        color: 'red',
      });
      return;
    }

    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.phone) {
      notifications.show({
        title: 'Erreur',
        message: 'Veuillez remplir tous les champs de l\'adresse',
        color: 'red',
      });
      return;
    }

    setCreatingOrder(true);
    try {
      const selectedUser = users.find((u) => u.uid === selectedUserId);
      if (!selectedUser) {
        throw new Error('Utilisateur introuvable');
      }

      // Construire les items de la commande
      const items: CartItem[] = validProducts.map((sp) => {
        const product = products.find((p) => p.id === sp.productId);
        if (!product) {
          throw new Error(`Produit ${sp.productId} introuvable`);
        }
        return {
          product,
          quantity: sp.quantity,
        };
      });

      // Calculer le total
      const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

      // Créer la commande
      const orderId = await createOrder({
        userId: selectedUserId,
        items,
        total,
        status: 'pending',
        customerName: `${selectedUser.firstName || ''} ${selectedUser.lastName || ''}`.trim() || selectedUser.displayName || 'Client Test',
        customerEmail: selectedUser.email,
        shippingAddress,
        deliveryMethod: 'home', // Mode par défaut pour les commandes de test
      });

      // Attribuer des points de fidélité (1 point par euro dépensé)
      const pointsToAdd = Math.floor(total);
      await addLoyaltyPoints(selectedUserId, pointsToAdd, orderId, `Commande #${orderId.slice(0, 8)}`);

      notifications.show({
        title: 'Commande de test créée',
        message: `La commande a été créée avec succès et ${pointsToAdd} points de fidélité ont été attribués`,
        color: 'green',
      });

      // Réinitialiser le formulaire
      setSelectedUserId(null);
      setSelectedProducts([{ productId: '', quantity: 1 }]);
      setShippingAddress({
        street: '',
        city: '',
        postalCode: '',
        country: 'France',
        phone: '',
      });
      closeTestOrder();

      // Rafraîchir la page pour voir la nouvelle commande
      window.location.reload();
    } catch (error) {
      console.error('Error creating test order:', error);
      notifications.show({
        title: 'Erreur',
        message: error instanceof Error ? error.message : 'Une erreur est survenue lors de la création de la commande',
        color: 'red',
      });
    } finally {
      setCreatingOrder(false);
    }
  };

  const addProductRow = () => {
    setSelectedProducts([...selectedProducts, { productId: '', quantity: 1 }]);
  };

  const removeProductRow = (index: number) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  const updateProductRow = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    const newProducts = [...selectedProducts];
    if (field === 'productId') {
      newProducts[index].productId = value as string;
    } else {
      newProducts[index].quantity = value as number;
    }
    setSelectedProducts(newProducts);
  };

  const calculateTotal = () => {
    return selectedProducts.reduce((sum, sp) => {
      if (!sp.productId) return sum;
      const product = products.find((p) => p.id === sp.productId);
      if (!product) return sum;
      return sum + product.price * sp.quantity;
    }, 0);
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <>
      <Stack gap="xl">
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={1}>Gestion des commandes</Title>
            <Text c="dimmed" size="lg" mt="xs">
              {orders.length} commandes au total
            </Text>
          </div>
          <LoadingButton
            leftSection={<IconTestPipe size={20} />}
            onClick={openTestOrder}
            variant="light"
            color="blue"
          >
            Créer commande de test
          </LoadingButton>
        </Group>

        <Group>
          <TextInput
            placeholder="Rechercher une commande..."
            leftSection={<IconSearch size={20} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Select
            placeholder="Tous les statuts"
            value={statusFilter}
            onChange={setStatusFilter}
            data={[
              { value: 'tous', label: 'Tous les statuts' },
              { value: 'pending', label: 'En attente' },
              { value: 'processing', label: 'En cours' },
              { value: 'shipped', label: 'Expédiées' },
              { value: 'delivered', label: 'Livrées' },
              { value: 'cancelled', label: 'Annulées' },
            ]}
            style={{ width: 200 }}
          />
        </Group>

        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>N° Commande</Table.Th>
              <Table.Th>Client</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th>Montant</Table.Th>
              <Table.Th>Statut</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredOrders.map((order) => (
              <Table.Tr key={order.id}>
                <Table.Td>
                  <Text fw={500}>#{order.id.padStart(6, '0')}</Text>
                </Table.Td>
                <Table.Td>
                  <div>
                    <Text fw={500}>{order.customerName}</Text>
                    <Text size="sm" c="dimmed">
                      {order.customerEmail}
                    </Text>
                  </div>
                </Table.Td>
                <Table.Td>
                  {order.createdAt.toLocaleDateString('fr-FR')}
                </Table.Td>
                <Table.Td>
                  <Text fw={600}>{order.total.toFixed(2)} €</Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={getStatusColor(order.status)} variant="light">
                    {getStatusLabel(order.status)}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon
                      variant="light"
                      color="blue"
                      onClick={() => handleViewOrder(order)}
                      title="Voir les détails"
                    >
                      <IconEye size={18} />
                    </ActionIcon>
                    {order.status === 'pending' && (
                      <ActionIcon
                        variant="light"
                        color="green"
                        onClick={() => handleUpdateStatus(order.id, 'processing')}
                        title="Marquer en cours"
                      >
                        <IconCheck size={18} />
                      </ActionIcon>
                    )}
                    {order.status === 'processing' && (
                      <ActionIcon
                        variant="light"
                        color="cyan"
                        onClick={() => handleUpdateStatus(order.id, 'shipped')}
                        title="Marquer comme expédiée"
                      >
                        <IconTruck size={18} />
                      </ActionIcon>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {filteredOrders.length === 0 && (
          <Text ta="center" c="dimmed" py={40}>
            {orders.length === 0
              ? 'Aucune commande pour le moment'
              : 'Aucune commande trouvée'}
          </Text>
        )}
      </Stack>

      <Modal
        opened={opened}
        onClose={close}
        title={
          <Group gap="sm">
            <Text fw={700}>Commande #{selectedOrder?.id.slice(0, 8).toUpperCase()}</Text>
            {selectedOrder && (
              <Badge color={getStatusColor(selectedOrder.status)} variant="light" size="lg">
                {getStatusLabel(selectedOrder.status)}
              </Badge>
            )}
          </Group>
        }
        size="xl"
      >
        {selectedOrder && (
          <Stack gap="lg">
            {/* Informations client */}
            <Paper p="md" withBorder>
              <Text size="sm" fw={600} c="dimmed" mb="xs">
                Client
              </Text>
              <Text fw={500}>{selectedOrder.customerName}</Text>
              <Text size="sm" c="dimmed">{selectedOrder.customerEmail}</Text>
            </Paper>

            {/* Gestion du statut */}
            <Paper p="md" withBorder>
              <Text size="sm" fw={600} c="dimmed" mb="md">
                Gestion du statut
              </Text>
              <Group gap="xs">
                {selectedOrder.status === 'pending' && (
                  <Button
                    size="sm"
                    leftSection={<IconPackage size={16} />}
                    onClick={() => handleUpdateStatusWithHistory(selectedOrder.id, 'processing', 'Commande en cours de préparation')}
                  >
                    Marquer en cours
                  </Button>
                )}
                {selectedOrder.status === 'processing' && (
                  <Button
                    size="sm"
                    color="cyan"
                    leftSection={<IconTruck size={16} />}
                    onClick={() => handleUpdateStatusWithHistory(selectedOrder.id, 'shipped', 'Commande expédiée')}
                  >
                    Marquer expédiée
                  </Button>
                )}
                {selectedOrder.status === 'shipped' && (
                  <Button
                    size="sm"
                    color="green"
                    leftSection={<IconCircleCheck size={16} />}
                    onClick={() => handleUpdateStatusWithHistory(selectedOrder.id, 'delivered', 'Commande livrée')}
                  >
                    Marquer livrée
                  </Button>
                )}
              </Group>
            </Paper>

            {/* Numéro de suivi (visible si expédiée) */}
            {(selectedOrder.status === 'shipped' || selectedOrder.status === 'delivered' || selectedOrder.trackingNumber) && (
              <Paper p="md" withBorder>
                <Text size="sm" fw={600} c="dimmed" mb="md">
                  Informations de suivi
                </Text>
                <Stack gap="sm">
                  <TextInput
                    label="Numéro de suivi"
                    placeholder="Ex: 1Z999AA10123456784"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.currentTarget.value)}
                    disabled={selectedOrder.status === 'delivered'}
                  />
                  <TextInput
                    label="URL de suivi (optionnel)"
                    placeholder="Ex: https://www.transporteur.com/suivi/..."
                    value={trackingUrl}
                    onChange={(e) => setTrackingUrl(e.currentTarget.value)}
                    disabled={selectedOrder.status === 'delivered'}
                  />
                  {selectedOrder.status !== 'delivered' && (
                    <Group justify="flex-end">
                      <LoadingButton
                        size="sm"
                        onClick={handleSaveTracking}
                        loading={updatingTracking}
                        disabled={!trackingNumber.trim()}
                      >
                        Enregistrer le suivi
                      </LoadingButton>
                    </Group>
                  )}
                </Stack>
              </Paper>
            )}

            {/* Historique des statuts */}
            {selectedOrder.statusHistory && selectedOrder.statusHistory.length > 0 && (
              <Paper p="md" withBorder>
                <Text size="sm" fw={600} c="dimmed" mb="md">
                  Historique
                </Text>
                <Timeline active={selectedOrder.statusHistory.length - 1} bulletSize={24}>
                  {selectedOrder.statusHistory.map((entry, index) => (
                    <Timeline.Item
                      key={index}
                      bullet={
                        entry.status === 'cancelled' ? <IconX size={12} /> :
                        entry.status === 'delivered' ? <IconCircleCheck size={12} /> :
                        entry.status === 'shipped' ? <IconTruck size={12} /> :
                        entry.status === 'processing' ? <IconPackage size={12} /> :
                        <IconClock size={12} />
                      }
                      title={getStatusLabel(entry.status)}
                    >
                      <Text size="xs" c="dimmed">
                        {entry.timestamp.toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                      {entry.note && (
                        <Text size="sm" mt={4}>
                          {entry.note}
                        </Text>
                      )}
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Paper>
            )}

            <Divider />

            {/* Mode de livraison */}
            <div>
              <Text size="sm" fw={600} c="dimmed" mb="xs">
                Mode de livraison
              </Text>
              <Group gap="xs">
                {selectedOrder.deliveryMethod === 'home' && (
                  <>
                    <IconTruck size={18} color="var(--mantine-color-blue-6)" />
                    <Text fw={500}>Livraison à domicile</Text>
                  </>
                )}
                {selectedOrder.deliveryMethod === 'relay' && (
                  <>
                    <IconMapPin size={18} color="var(--mantine-color-blue-6)" />
                    <Text fw={500}>Point relais</Text>
                  </>
                )}
                {selectedOrder.deliveryMethod === 'express' && (
                  <>
                    <IconRocket size={18} color="var(--mantine-color-orange-6)" />
                    <Text fw={500}>Livraison express</Text>
                  </>
                )}
              </Group>

              {selectedOrder.deliveryMethod === 'relay' && selectedOrder.shippingAddress.relayPointName && (
                <Paper p="sm" mt="sm" style={{ background: '#f0f8ff', border: '1px solid #4dabf7' }}>
                  <Text size="sm" fw={600} c="blue" mb={4}>
                    Point relais sélectionné :
                  </Text>
                  <Text size="sm">
                    {selectedOrder.shippingAddress.relayPointName}
                  </Text>
                </Paper>
              )}
            </div>

            {/* Adresse */}
            <div>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={600} c="dimmed">
                  {selectedOrder.deliveryMethod === 'relay' ? 'Adresse de facturation' : 'Adresse de livraison'}
                </Text>
                {(selectedOrder.status === 'pending' || selectedOrder.status === 'processing') && !editingAddress && (
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<IconEdit size={14} />}
                    onClick={() => setEditingAddress(true)}
                  >
                    Modifier
                  </Button>
                )}
              </Group>

              {editingAddress ? (
                <Paper p="md" withBorder>
                  <Stack gap="sm">
                    <TextInput
                      label="Rue"
                      value={editedAddress.street}
                      onChange={(e) => setEditedAddress({ ...editedAddress, street: e.currentTarget.value })}
                      required
                    />
                    <Grid>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Code postal"
                          value={editedAddress.postalCode}
                          onChange={(e) => setEditedAddress({ ...editedAddress, postalCode: e.currentTarget.value })}
                          required
                        />
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Ville"
                          value={editedAddress.city}
                          onChange={(e) => setEditedAddress({ ...editedAddress, city: e.currentTarget.value })}
                          required
                        />
                      </Grid.Col>
                    </Grid>
                    <Grid>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Pays"
                          value={editedAddress.country}
                          onChange={(e) => setEditedAddress({ ...editedAddress, country: e.currentTarget.value })}
                          required
                        />
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <TextInput
                          label="Téléphone"
                          value={editedAddress.phone}
                          onChange={(e) => setEditedAddress({ ...editedAddress, phone: e.currentTarget.value })}
                          required
                        />
                      </Grid.Col>
                    </Grid>
                    <Group justify="flex-end">
                      <Button
                        variant="subtle"
                        size="sm"
                        onClick={() => {
                          setEditingAddress(false);
                          setEditedAddress({
                            street: selectedOrder.shippingAddress.street,
                            city: selectedOrder.shippingAddress.city,
                            postalCode: selectedOrder.shippingAddress.postalCode,
                            country: selectedOrder.shippingAddress.country,
                            phone: selectedOrder.shippingAddress.phone,
                          });
                        }}
                        disabled={updatingOrder}
                      >
                        Annuler
                      </Button>
                      <LoadingButton
                        size="sm"
                        onClick={handleUpdateAddress}
                        loading={updatingOrder}
                      >
                        Enregistrer l'adresse
                      </LoadingButton>
                    </Group>
                  </Stack>
                </Paper>
              ) : (
                <>
                  <Text>{selectedOrder.shippingAddress.street}</Text>
                  <Text>
                    {selectedOrder.shippingAddress.postalCode}{' '}
                    {selectedOrder.shippingAddress.city}
                  </Text>
                  <Text>{selectedOrder.shippingAddress.country}</Text>
                  <Text size="sm" c="dimmed" mt="xs">
                    Tél: {selectedOrder.shippingAddress.phone}
                  </Text>
                </>
              )}
            </div>

            {/* Modification du mode de livraison */}
            {(selectedOrder.status === 'pending' || selectedOrder.status === 'processing') && (
              <Paper p="md" withBorder style={{ background: '#fafafa' }}>
                <Group justify="space-between" mb="md">
                  <Text size="sm" fw={600}>
                    Modifier le mode de livraison
                  </Text>
                  {!editingDelivery && (
                    <Button
                      size="xs"
                      variant="light"
                      leftSection={<IconEdit size={14} />}
                      onClick={() => setEditingDelivery(true)}
                    >
                      Modifier
                    </Button>
                  )}
                </Group>

                {editingDelivery ? (
                  <Stack gap="sm">
                    <Radio.Group value={editedDeliveryMethod} onChange={(value) => setEditedDeliveryMethod(value as any)}>
                      <Stack gap="xs">
                        <Radio value="home" label="Livraison à domicile" />
                        <Radio value="relay" label="Point relais" />
                        <Radio value="express" label="Livraison express" />
                      </Stack>
                    </Radio.Group>
                    <Group justify="flex-end">
                      <Button
                        variant="subtle"
                        size="sm"
                        onClick={() => {
                          setEditingDelivery(false);
                          setEditedDeliveryMethod(selectedOrder.deliveryMethod);
                        }}
                        disabled={updatingOrder}
                      >
                        Annuler
                      </Button>
                      <LoadingButton
                        size="sm"
                        onClick={handleUpdateDeliveryMethod}
                        loading={updatingOrder}
                      >
                        Enregistrer le mode
                      </LoadingButton>
                    </Group>
                  </Stack>
                ) : (
                  <Text size="sm" c="dimmed">
                    Cliquez sur "Modifier" pour changer le mode de livraison
                  </Text>
                )}
              </Paper>
            )}

            <Divider />

            {/* Total */}
            <Group justify="space-between">
              <Text fw={600} size="lg">Montant total</Text>
              <Text fw={700} size="xl" c="greenCBD">
                {selectedOrder.total.toFixed(2)} €
              </Text>
            </Group>

            {/* Annulation */}
            {(selectedOrder.status === 'pending' || selectedOrder.status === 'processing') && (
              <Paper p="md" withBorder style={{ borderColor: 'var(--mantine-color-red-6)' }}>
                <Text size="sm" fw={600} c="red" mb="sm">
                  Zone de danger
                </Text>
                <Textarea
                  label="Raison de l'annulation"
                  placeholder="Indiquez la raison de l'annulation..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.currentTarget.value)}
                  minRows={2}
                  mb="sm"
                />
                <LoadingButton
                  color="red"
                  leftSection={<IconAlertCircle size={16} />}
                  onClick={handleCancelOrder}
                  loading={cancelling}
                  disabled={!cancelReason.trim()}
                >
                  Annuler la commande
                </LoadingButton>
              </Paper>
            )}

            {/* Actions */}
            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={close}>
                Fermer
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>

      {/* Modal de création de commande de test */}
      <Modal
        opened={testOrderOpened}
        onClose={closeTestOrder}
        title="Créer une commande de test"
        size="xl"
      >
        <Stack gap="lg">
          {/* Sélection de l'utilisateur */}
          <div>
            <Text fw={500} mb="xs">
              Utilisateur
            </Text>
            <Select
              placeholder="Sélectionner un utilisateur"
              value={selectedUserId}
              onChange={setSelectedUserId}
              data={users.map((user) => ({
                value: user.uid,
                label: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.displayName || user.email,
              }))}
              searchable
              disabled={loadingUsers}
            />
          </div>

          <Divider />

          {/* Sélection des produits */}
          <div>
            <Group justify="space-between" mb="xs">
              <Text fw={500}>Produits</Text>
              <LoadingButton
                size="xs"
                variant="light"
                leftSection={<IconPlus size={16} />}
                onClick={addProductRow}
              >
                Ajouter un produit
              </LoadingButton>
            </Group>

            <Stack gap="md">
              {selectedProducts.map((sp, index) => (
                <Paper key={index} p="md" withBorder>
                  <Grid>
                    <Grid.Col span={7}>
                      <Select
                        placeholder="Sélectionner un produit"
                        value={sp.productId}
                        onChange={(value) => updateProductRow(index, 'productId', value || '')}
                        data={products.map((product) => ({
                          value: product.id,
                          label: `${product.name} - ${product.price.toFixed(2)}€`,
                        }))}
                        searchable
                      />
                    </Grid.Col>
                    <Grid.Col span={3}>
                      <NumberInput
                        placeholder="Quantité"
                        value={sp.quantity}
                        onChange={(value) => updateProductRow(index, 'quantity', value || 1)}
                        min={1}
                        max={100}
                      />
                    </Grid.Col>
                    <Grid.Col span={2}>
                      <LoadingButton
                        fullWidth
                        variant="light"
                        color="red"
                        onClick={() => removeProductRow(index)}
                        disabled={selectedProducts.length === 1}
                      >
                        Retirer
                      </LoadingButton>
                    </Grid.Col>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          </div>

          <Divider />

          {/* Adresse de livraison */}
          <div>
            <Text fw={500} mb="xs">
              Adresse de livraison
            </Text>
            <Stack gap="md">
              <TextInput
                label="Rue"
                placeholder="123 Rue de la République"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.currentTarget.value })}
                required
              />
              <Grid>
                <Grid.Col span={6}>
                  <TextInput
                    label="Code postal"
                    placeholder="75001"
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.currentTarget.value })}
                    required
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput
                    label="Ville"
                    placeholder="Paris"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.currentTarget.value })}
                    required
                  />
                </Grid.Col>
              </Grid>
              <Grid>
                <Grid.Col span={6}>
                  <TextInput
                    label="Pays"
                    placeholder="France"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.currentTarget.value })}
                    required
                  />
                </Grid.Col>
                <Grid.Col span={6}>
                  <TextInput
                    label="Téléphone"
                    placeholder="06 12 34 56 78"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.currentTarget.value })}
                    required
                  />
                </Grid.Col>
              </Grid>
            </Stack>
          </div>

          <Divider />

          {/* Total */}
          <Paper p="md" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <Group justify="space-between">
              <Text fw={600} size="lg">
                Total de la commande
              </Text>
              <Text fw={700} size="xl" c="green">
                {calculateTotal().toFixed(2)} €
              </Text>
            </Group>
            <Text size="sm" c="dimmed" mt="xs">
              {Math.floor(calculateTotal())} points de fidélité seront attribués
            </Text>
          </Paper>

          {/* Actions */}
          <Group justify="flex-end" mt="md">
            <LoadingButton variant="subtle" onClick={closeTestOrder} disabled={creatingOrder}>
              Annuler
            </LoadingButton>
            <LoadingButton
              onClick={handleCreateTestOrder}
              loading={creatingOrder}
              leftSection={<IconCheck size={20} />}
            >
              Créer la commande
            </LoadingButton>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
