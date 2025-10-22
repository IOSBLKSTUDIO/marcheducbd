'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Paper,
  Table,
  Badge,
  Group,
  Text,
  Stack,
  Modal,
  TextInput,
  Select,
  NumberInput,
  Textarea,
  Switch,
  MultiSelect,
  ActionIcon,
  Tooltip,
  Alert,
  Grid,
  Card,
  RingProgress,
} from '@mantine/core';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconCopy,
  IconCheck,
  IconAlertCircle,
  IconPercentage,
  IconCurrencyEuro,
  IconTruck,
  IconSparkles,
  IconCalendar,
  IconUsers,
  IconShoppingCart,
  IconFilter,
  IconFilterOff,
} from '@tabler/icons-react';
import { DateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { modals } from '@mantine/modals';
import { AdminLayout } from '@/components/AdminLayout';
import { LoadingButton } from '@/components/LoadingButton';
import {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  initializeDefaultCoupons,
  generateCouponCode,
  type Coupon,
} from '@/lib/services/coupons.service';
import { Timestamp } from 'firebase/firestore';

const COUPON_TYPES = [
  { value: 'percentage', label: 'Pourcentage' },
  { value: 'fixed', label: 'Montant fixe' },
  { value: 'free_shipping', label: 'Livraison gratuite' },
];

const PRODUCT_CATEGORIES = [
  { value: 'fleurs', label: 'Fleurs CBD' },
  { value: 'huiles', label: 'Huiles CBD' },
  { value: 'resines', label: 'Résines CBD' },
  { value: 'infusions', label: 'Infusions' },
  { value: 'cosmetiques', label: 'Cosmétiques' },
  { value: 'vaporisateurs', label: 'Vaporisateurs' },
  { value: 'accessoires', label: 'Accessoires' },
];

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [modalOpened, setModalOpened] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Filtres
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterSource, setFilterSource] = useState<string | null>(null);
  const [filterRestriction, setFilterRestriction] = useState<string | null>(null);

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const data = await getCoupons();
      setCoupons(data);
    } catch (error) {
      console.error('Error loading coupons:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les coupons',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInitialize = async () => {
    try {
      setInitializing(true);
      await initializeDefaultCoupons();
      await loadCoupons();
      notifications.show({
        title: 'Succès',
        message: 'Configuration par défaut initialisée',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Erreur lors de l\'initialisation',
        color: 'red',
      });
    } finally {
      setInitializing(false);
    }
  };

  const handleCreate = () => {
    setEditingCoupon(null);
    setModalOpened(true);
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setModalOpened(true);
  };

  const handleDelete = (coupon: Coupon) => {
    modals.openConfirmModal({
      title: 'Supprimer le coupon',
      children: (
        <Text size="sm">
          Êtes-vous sûr de vouloir supprimer le coupon <strong>{coupon.code}</strong> ?
          Cette action est irréversible.
        </Text>
      ),
      labels: { confirm: 'Supprimer', cancel: 'Annuler' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteCoupon(coupon.id!);
          await loadCoupons();
          notifications.show({
            title: 'Succès',
            message: 'Coupon supprimé',
            color: 'green',
          });
        } catch (error: any) {
          notifications.show({
            title: 'Erreur',
            message: error.message,
            color: 'red',
          });
        }
      },
    });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    notifications.show({
      title: 'Code copié',
      message: `Le code ${code} a été copié`,
      color: 'green',
      autoClose: 2000,
    });
  };

  const getCouponStatus = (coupon: Coupon) => {
    if (!coupon.isActive) {
      return { label: 'Inactif', color: 'gray' };
    }

    const now = new Date();
    const startDate = coupon.startDate.toDate();
    const endDate = coupon.endDate.toDate();

    if (now < startDate) {
      return { label: 'Programmé', color: 'blue' };
    }

    if (now > endDate) {
      return { label: 'Expiré', color: 'red' };
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return { label: 'Épuisé', color: 'orange' };
    }

    return { label: 'Actif', color: 'green' };
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <IconPercentage size={16} />;
      case 'fixed':
        return <IconCurrencyEuro size={16} />;
      case 'free_shipping':
        return <IconTruck size={16} />;
      default:
        return null;
    }
  };

  const getTypeLabel = (type: string) => {
    return COUPON_TYPES.find((t) => t.value === type)?.label || type;
  };

  const formatValue = (coupon: Coupon) => {
    switch (coupon.type) {
      case 'percentage':
        return `${coupon.value}%`;
      case 'fixed':
        return `${coupon.value}€`;
      case 'free_shipping':
        return 'Gratuit';
      default:
        return coupon.value;
    }
  };

  const getUsagePercentage = (coupon: Coupon) => {
    if (!coupon.usageLimit) return 0;
    return Math.round((coupon.usageCount / coupon.usageLimit) * 100);
  };

  // Réinitialiser tous les filtres
  const resetFilters = () => {
    setFilterType(null);
    setFilterStatus(null);
    setFilterSource(null);
    setFilterRestriction(null);
  };

  // Filtrer les coupons
  const filteredCoupons = coupons.filter((coupon) => {
    // Filtre par type
    if (filterType && coupon.type !== filterType) {
      return false;
    }

    // Filtre par statut
    if (filterStatus) {
      const status = getCouponStatus(coupon);
      if (status.label.toLowerCase() !== filterStatus) {
        return false;
      }
    }

    // Filtre par source (roue ou manuel)
    if (filterSource === 'wheel' && !coupon.code.startsWith('WHEEL')) {
      return false;
    }
    if (filterSource === 'manual' && coupon.code.startsWith('WHEEL')) {
      return false;
    }

    // Filtre par restriction utilisateur
    if (filterRestriction === 'restricted' && (!coupon.userIds || coupon.userIds.length === 0)) {
      return false;
    }
    if (filterRestriction === 'public' && coupon.userIds && coupon.userIds.length > 0) {
      return false;
    }

    return true;
  });

  // Vérifier si des filtres sont actifs
  const hasActiveFilters = filterType || filterStatus || filterSource || filterRestriction;

  // Statistics (basées sur les coupons filtrés)
  const stats = {
    total: coupons.length,
    active: coupons.filter(
      (c) =>
        c.isActive &&
        new Date() >= c.startDate.toDate() &&
        new Date() <= c.endDate.toDate() &&
        (!c.usageLimit || c.usageCount < c.usageLimit)
    ).length,
    totalUsage: coupons.reduce((sum, c) => sum + c.usageCount, 0),
    totalDiscount: 0, // TODO: calculer le total des réductions
  };

  return (
    <AdminLayout>
      <Container size="xl" py="xl">
        <Stack gap="xl">
          <Group justify="space-between">
            <div>
              <Title order={1}>Codes Promo</Title>
              <Text c="dimmed" size="sm">
                Gérez vos coupons et codes promotionnels
              </Text>
            </div>
            <Group>
              {coupons.length === 0 && (
                <LoadingButton
                  onClick={handleInitialize}
                  loading={initializing}
                  leftSection={<IconSparkles size={20} />}
                  variant="light"
                >
                  Initialiser la configuration
                </LoadingButton>
              )}
              <LoadingButton onClick={handleCreate} leftSection={<IconPlus size={20} />}>
                Nouveau coupon
              </LoadingButton>
            </Group>
          </Group>

          {/* Statistics Cards */}
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Total coupons
                  </Text>
                  <Text size="xl" fw={700}>
                    {stats.total}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Coupons actifs
                  </Text>
                  <Text size="xl" fw={700} c="green">
                    {stats.active}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Utilisations totales
                  </Text>
                  <Text size="xl" fw={700} c="blue">
                    {stats.totalUsage}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Réduction totale
                  </Text>
                  <Text size="xl" fw={700} c="orange">
                    -
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>

          {/* Filtres */}
          {coupons.length > 0 && (
            <Paper p="md" withBorder>
              <Stack gap="md">
                <Group justify="space-between">
                  <Group gap="xs">
                    <IconFilter size={20} />
                    <Text fw={700}>Filtres</Text>
                    {hasActiveFilters && (
                      <Badge color="blue" variant="light">
                        {[filterType, filterStatus, filterSource, filterRestriction].filter(Boolean).length} actif(s)
                      </Badge>
                    )}
                  </Group>
                  {hasActiveFilters && (
                    <LoadingButton
                      size="xs"
                      variant="subtle"
                      leftSection={<IconFilterOff size={16} />}
                      onClick={resetFilters}
                    >
                      Réinitialiser
                    </LoadingButton>
                  )}
                </Group>

                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <Select
                      label="Type de réduction"
                      placeholder="Tous les types"
                      data={[
                        { value: 'percentage', label: 'Pourcentage' },
                        { value: 'fixed', label: 'Montant fixe' },
                        { value: 'free_shipping', label: 'Livraison gratuite' },
                      ]}
                      value={filterType}
                      onChange={setFilterType}
                      clearable
                      leftSection={<IconPercentage size={16} />}
                    />
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <Select
                      label="Statut"
                      placeholder="Tous les statuts"
                      data={[
                        { value: 'actif', label: 'Actif' },
                        { value: 'inactif', label: 'Inactif' },
                        { value: 'expiré', label: 'Expiré' },
                        { value: 'programmé', label: 'Programmé' },
                        { value: 'épuisé', label: 'Épuisé' },
                      ]}
                      value={filterStatus}
                      onChange={setFilterStatus}
                      clearable
                      leftSection={<IconCalendar size={16} />}
                    />
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <Select
                      label="Source"
                      placeholder="Toutes les sources"
                      data={[
                        { value: 'wheel', label: 'Roue de la Chance' },
                        { value: 'manual', label: 'Créé manuellement' },
                      ]}
                      value={filterSource}
                      onChange={setFilterSource}
                      clearable
                      leftSection={<IconSparkles size={16} />}
                    />
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
                    <Select
                      label="Restriction"
                      placeholder="Toutes restrictions"
                      data={[
                        { value: 'public', label: 'Public' },
                        { value: 'restricted', label: 'Réservé à des users' },
                      ]}
                      value={filterRestriction}
                      onChange={setFilterRestriction}
                      clearable
                      leftSection={<IconUsers size={16} />}
                    />
                  </Grid.Col>
                </Grid>

                {filteredCoupons.length !== coupons.length && (
                  <Alert color="blue" variant="light">
                    <Text size="sm">
                      {filteredCoupons.length} coupon(s) sur {coupons.length} affiché(s)
                    </Text>
                  </Alert>
                )}
              </Stack>
            </Paper>
          )}

          {loading ? (
            <Paper p="xl" withBorder>
              <Text ta="center" c="dimmed">
                Chargement...
              </Text>
            </Paper>
          ) : coupons.length === 0 ? (
            <Alert icon={<IconAlertCircle size={20} />} title="Aucun coupon" color="blue">
              <Stack gap="sm">
                <Text size="sm">
                  Vous n'avez pas encore créé de coupons. Commencez par initialiser une configuration par défaut ou créez votre premier coupon.
                </Text>
                <Group>
                  <LoadingButton
                    onClick={handleInitialize}
                    loading={initializing}
                    leftSection={<IconSparkles size={16} />}
                    variant="light"
                    size="sm"
                  >
                    Initialiser
                  </LoadingButton>
                  <LoadingButton
                    onClick={handleCreate}
                    leftSection={<IconPlus size={16} />}
                    size="sm"
                  >
                    Créer un coupon
                  </LoadingButton>
                </Group>
              </Stack>
            </Alert>
          ) : (
            <Paper withBorder>
              <Table highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Code</Table.Th>
                    <Table.Th>Type</Table.Th>
                    <Table.Th>Valeur</Table.Th>
                    <Table.Th>Utilisation</Table.Th>
                    <Table.Th>Validité</Table.Th>
                    <Table.Th>Statut</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredCoupons.map((coupon) => {
                    const status = getCouponStatus(coupon);
                    const usagePercentage = getUsagePercentage(coupon);

                    return (
                      <Table.Tr key={coupon.id}>
                        <Table.Td>
                          <Stack gap={4}>
                            <Group gap="xs">
                              <Text fw={700} ff="monospace">
                                {coupon.code}
                              </Text>
                              <Tooltip label={copiedCode === coupon.code ? 'Copié !' : 'Copier'}>
                                <ActionIcon
                                  size="sm"
                                  variant="subtle"
                                  onClick={() => copyCode(coupon.code)}
                                >
                                  {copiedCode === coupon.code ? (
                                    <IconCheck size={16} />
                                  ) : (
                                    <IconCopy size={16} />
                                  )}
                                </ActionIcon>
                              </Tooltip>
                            </Group>
                            <Text size="xs" c="dimmed">
                              {coupon.description}
                            </Text>
                            <Group gap={4}>
                              {/* Badge Roue de la chance */}
                              {coupon.code.startsWith('WHEEL') && (
                                <Tooltip label="Généré par la Roue de la Chance">
                                  <Badge
                                    size="xs"
                                    variant="gradient"
                                    gradient={{ from: 'grape', to: 'violet' }}
                                    leftSection={<IconSparkles size={10} />}
                                  >
                                    Roue
                                  </Badge>
                                </Tooltip>
                              )}
                              {/* Badge Utilisateur réservé */}
                              {coupon.userIds && coupon.userIds.length > 0 && (
                                <Tooltip
                                  label={`Réservé à ${coupon.userIds.length} utilisateur(s)\nUID: ${coupon.userIds[0].substring(0, 8)}...`}
                                  multiline
                                  w={220}
                                >
                                  <Badge
                                    size="xs"
                                    variant="light"
                                    color="orange"
                                    leftSection={<IconUsers size={10} />}
                                  >
                                    {coupon.userIds.length} user{coupon.userIds.length > 1 ? 's' : ''}
                                  </Badge>
                                </Tooltip>
                              )}
                            </Group>
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Badge
                            leftSection={getTypeIcon(coupon.type)}
                            variant="light"
                            color="blue"
                          >
                            {getTypeLabel(coupon.type)}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Text fw={600}>{formatValue(coupon)}</Text>
                          {coupon.minPurchase && (
                            <Text size="xs" c="dimmed">
                              Min: {coupon.minPurchase}€
                            </Text>
                          )}
                        </Table.Td>
                        <Table.Td>
                          {coupon.usageLimit ? (
                            <Group gap="xs">
                              <RingProgress
                                size={40}
                                thickness={4}
                                sections={[
                                  { value: usagePercentage, color: 'blue' },
                                ]}
                                label={
                                  <Text size="xs" ta="center" fw={700}>
                                    {usagePercentage}%
                                  </Text>
                                }
                              />
                              <div>
                                <Text size="sm" fw={500}>
                                  {coupon.usageCount} / {coupon.usageLimit}
                                </Text>
                                {coupon.usageLimitPerUser && (
                                  <Text size="xs" c="dimmed">
                                    Max {coupon.usageLimitPerUser}/user
                                  </Text>
                                )}
                              </div>
                            </Group>
                          ) : (
                            <div>
                              <Text size="sm" fw={500}>
                                {coupon.usageCount}
                              </Text>
                              <Text size="xs" c="dimmed">
                                Illimité
                              </Text>
                            </div>
                          )}
                        </Table.Td>
                        <Table.Td>
                          <Stack gap={4}>
                            <Text size="xs">
                              {coupon.startDate.toDate().toLocaleDateString('fr-FR')}
                            </Text>
                            <Text size="xs" c="dimmed">
                              au
                            </Text>
                            <Text size="xs">
                              {coupon.endDate.toDate().toLocaleDateString('fr-FR')}
                            </Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Badge color={status.color} variant="light">
                            {status.label}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          <Group gap="xs" wrap="nowrap">
                            <Tooltip label="Modifier">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => handleEdit(coupon)}
                              >
                                <IconEdit size={18} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label="Supprimer">
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDelete(coupon)}
                              >
                                <IconTrash size={18} />
                              </ActionIcon>
                            </Tooltip>
                          </Group>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
        </Stack>

        <CouponFormModal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          coupon={editingCoupon}
          onUpdate={loadCoupons}
        />
      </Container>
    </AdminLayout>
  );
}

interface CouponFormModalProps {
  opened: boolean;
  onClose: () => void;
  coupon: Coupon | null;
  onUpdate: () => void;
}

function CouponFormModal({ opened, onClose, coupon, onUpdate }: CouponFormModalProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      code: coupon?.code || '',
      description: coupon?.description || '',
      type: coupon?.type || 'percentage',
      value: coupon?.value || 0,
      minPurchase: coupon?.minPurchase || 0,
      maxDiscount: coupon?.maxDiscount || 0,
      categories: coupon?.categories || [],
      firstOrderOnly: coupon?.firstOrderOnly || false,
      usageLimit: coupon?.usageLimit || 0,
      usageLimitPerUser: coupon?.usageLimitPerUser || 0,
      startDate: coupon?.startDate ? coupon.startDate.toDate() : new Date(),
      endDate: coupon?.endDate
        ? coupon.endDate.toDate()
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: coupon?.isActive ?? true,
    },
    validate: {
      code: (value) => (!value ? 'Code requis' : null),
      description: (value) => (!value ? 'Description requise' : null),
      value: (value, values) =>
        values.type !== 'free_shipping' && value <= 0 ? 'Valeur requise' : null,
      startDate: (value) => (!value ? 'Date de début requise' : null),
      endDate: (value, values) =>
        !value
          ? 'Date de fin requise'
          : value <= values.startDate
          ? 'La date de fin doit être après la date de début'
          : null,
    },
  });

  useEffect(() => {
    if (opened) {
      if (coupon) {
        form.setValues({
          code: coupon.code,
          description: coupon.description,
          type: coupon.type,
          value: coupon.value,
          minPurchase: coupon.minPurchase || 0,
          maxDiscount: coupon.maxDiscount || 0,
          categories: coupon.categories || [],
          firstOrderOnly: coupon.firstOrderOnly || false,
          usageLimit: coupon.usageLimit || 0,
          usageLimitPerUser: coupon.usageLimitPerUser || 0,
          startDate: coupon.startDate.toDate(),
          endDate: coupon.endDate.toDate(),
          isActive: coupon.isActive,
        });
      } else {
        form.reset();
      }
    }
  }, [opened, coupon]);

  const handleSubmit = async (values: typeof form.values) => {
    try {
      setLoading(true);

      const couponData = {
        code: values.code.toUpperCase(),
        description: values.description,
        type: values.type as 'percentage' | 'fixed' | 'free_shipping',
        value: values.type === 'free_shipping' ? 0 : values.value,
        minPurchase: values.minPurchase > 0 ? values.minPurchase : undefined,
        maxDiscount:
          values.type === 'percentage' && values.maxDiscount > 0
            ? values.maxDiscount
            : undefined,
        categories: values.categories.length > 0 ? values.categories : undefined,
        firstOrderOnly: values.firstOrderOnly,
        usageLimit: values.usageLimit > 0 ? values.usageLimit : undefined,
        usageLimitPerUser: values.usageLimitPerUser > 0 ? values.usageLimitPerUser : undefined,
        startDate: Timestamp.fromDate(values.startDate),
        endDate: Timestamp.fromDate(values.endDate),
        isActive: values.isActive,
        usageCount: coupon?.usageCount || 0,
      };

      if (coupon) {
        await updateCoupon(coupon.id!, couponData);
        notifications.show({
          title: 'Succès',
          message: 'Coupon modifié',
          color: 'green',
        });
      } else {
        await createCoupon(couponData);
        notifications.show({
          title: 'Succès',
          message: 'Coupon créé',
          color: 'green',
        });
      }

      onUpdate();
      onClose();
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message,
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = () => {
    const code = generateCouponCode('PROMO', 12);
    form.setFieldValue('code', code);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={coupon ? 'Modifier le coupon' : 'Nouveau coupon'}
      size="lg"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Group grow align="flex-end">
            <TextInput
              label="Code promo"
              placeholder="NOEL2024"
              required
              {...form.getInputProps('code')}
              styles={{
                input: { textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700 },
              }}
            />
            <LoadingButton
              onClick={handleGenerateCode}
              variant="light"
              leftSection={<IconSparkles size={16} />}
            >
              Générer
            </LoadingButton>
          </Group>

          <Textarea
            label="Description"
            placeholder="Description du coupon"
            required
            {...form.getInputProps('description')}
          />

          <Select
            label="Type de réduction"
            data={COUPON_TYPES}
            required
            {...form.getInputProps('type')}
          />

          {form.values.type !== 'free_shipping' && (
            <NumberInput
              label={
                form.values.type === 'percentage'
                  ? 'Pourcentage de réduction'
                  : 'Montant de réduction'
              }
              placeholder={form.values.type === 'percentage' ? '10' : '5'}
              min={0}
              max={form.values.type === 'percentage' ? 100 : undefined}
              suffix={form.values.type === 'percentage' ? ' %' : ' €'}
              required
              {...form.getInputProps('value')}
            />
          )}

          <NumberInput
            label="Montant minimum d'achat"
            placeholder="0"
            min={0}
            suffix=" €"
            description="Laisser à 0 pour aucun minimum"
            {...form.getInputProps('minPurchase')}
          />

          {form.values.type === 'percentage' && (
            <NumberInput
              label="Réduction maximale"
              placeholder="0"
              min={0}
              suffix=" €"
              description="Montant maximum de réduction (0 = illimité)"
              {...form.getInputProps('maxDiscount')}
            />
          )}

          <MultiSelect
            label="Catégories éligibles"
            placeholder="Toutes les catégories"
            data={PRODUCT_CATEGORIES}
            description="Laisser vide pour toutes les catégories"
            {...form.getInputProps('categories')}
          />

          <Grid>
            <Grid.Col span={6}>
              <NumberInput
                label="Limite d'utilisation totale"
                placeholder="0"
                min={0}
                description="0 = illimité"
                {...form.getInputProps('usageLimit')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <NumberInput
                label="Limite par utilisateur"
                placeholder="0"
                min={0}
                description="0 = illimité"
                {...form.getInputProps('usageLimitPerUser')}
              />
            </Grid.Col>
          </Grid>

          <Grid>
            <Grid.Col span={6}>
              <DateTimePicker
                label="Date de début"
                placeholder="Sélectionner une date"
                required
                {...form.getInputProps('startDate')}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <DateTimePicker
                label="Date de fin"
                placeholder="Sélectionner une date"
                required
                {...form.getInputProps('endDate')}
              />
            </Grid.Col>
          </Grid>

          <Switch
            label="Réservé aux premières commandes uniquement"
            {...form.getInputProps('firstOrderOnly', { type: 'checkbox' })}
          />

          <Switch
            label="Coupon actif"
            {...form.getInputProps('isActive', { type: 'checkbox' })}
          />

          <Group justify="flex-end" mt="md">
            <LoadingButton variant="subtle" onClick={onClose}>
              Annuler
            </LoadingButton>
            <LoadingButton type="submit" loading={loading}>
              {coupon ? 'Modifier' : 'Créer'}
            </LoadingButton>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
