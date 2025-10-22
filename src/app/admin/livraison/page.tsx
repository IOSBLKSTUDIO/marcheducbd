'use client';

import { useState, useEffect } from 'react';
import {
  Stack,
  Title,
  Text,
  Button,
  Table,
  Badge,
  Group,
  Modal,
  TextInput,
  Select,
  Switch,
  NumberInput,
  ActionIcon,
  Tabs,
  Card,
  MultiSelect,
  Alert,
  Paper,
  Divider,
} from '@mantine/core';
import {
  IconTruck,
  IconPlus,
  IconEdit,
  IconTrash,
  IconWorld,
  IconPackage,
  IconAlertCircle,
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  getShippingZones,
  getShippingMethods,
  createShippingZone,
  updateShippingZone,
  deleteShippingZone,
  createShippingMethod,
  updateShippingMethod,
  deleteShippingMethod,
  initializeDefaultShipping,
  type ShippingZone,
  type ShippingMethod,
} from '@/lib/services/shipping.service';
import { LoadingButton } from '@/components/LoadingButton';

const CARRIERS = ['Colissimo', 'Chronopost', 'Mondial Relay', 'UPS', 'DHL', 'Autre'];
const COMMON_COUNTRIES = [
  'France',
  'Allemagne',
  'Belgique',
  'Espagne',
  'Italie',
  'Luxembourg',
  'Pays-Bas',
  'Portugal',
  'Autriche',
  'Suisse',
];

export default function LivraisonPage() {
  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);

  const loadData = async () => {
    try {
      const [zonesData, methodsData] = await Promise.all([getShippingZones(), getShippingMethods()]);
      setZones(zonesData);
      setMethods(methodsData);
    } catch (error) {
      console.error('Error loading shipping data:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les données de livraison',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInitialize = async () => {
    setInitializing(true);
    try {
      await initializeDefaultShipping();
      await loadData();
      notifications.show({
        title: 'Succès',
        message: 'Configuration par défaut initialisée',
        color: 'green',
      });
    } catch (error) {
      console.error('Error initializing:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Erreur lors de l\'initialisation',
        color: 'red',
      });
    } finally {
      setInitializing(false);
    }
  };

  if (loading) {
    return <Text>Chargement...</Text>;
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <div>
          <Title order={1}>Gestion de la livraison</Title>
          <Text c="dimmed" size="sm" mt="xs">
            Configuration des zones et méthodes de livraison
          </Text>
        </div>
        {zones.length === 0 && (
          <LoadingButton
            onClick={handleInitialize}
            loading={initializing}
            leftSection={<IconTruck size={16} />}
          >
            Initialiser la configuration
          </LoadingButton>
        )}
      </Group>

      {zones.length === 0 && !initializing && (
        <Alert icon={<IconAlertCircle size={20} />} color="blue" variant="light">
          <Text size="sm">
            Aucune configuration de livraison détectée. Cliquez sur "Initialiser la configuration"
            pour créer des zones et méthodes par défaut (France + Europe).
          </Text>
        </Alert>
      )}

      <Tabs defaultValue="zones">
        <Tabs.List>
          <Tabs.Tab value="zones" leftSection={<IconWorld size={16} />}>
            Zones de livraison ({zones.length})
          </Tabs.Tab>
          <Tabs.Tab value="methods" leftSection={<IconPackage size={16} />}>
            Méthodes de livraison ({methods.length})
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="zones" pt="xl">
          <ZonesTab zones={zones} onUpdate={loadData} />
        </Tabs.Panel>

        <Tabs.Panel value="methods" pt="xl">
          <MethodsTab methods={methods} zones={zones} onUpdate={loadData} />
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

// ========== ZONES TAB ==========
function ZonesTab({ zones, onUpdate }: { zones: ShippingZone[]; onUpdate: () => void }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);

  const handleEdit = (zone: ShippingZone) => {
    setEditingZone(zone);
    open();
  };

  const handleAdd = () => {
    setEditingZone(null);
    open();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette zone ?')) return;

    try {
      await deleteShippingZone(id);
      notifications.show({
        title: 'Zone supprimée',
        message: 'La zone a été supprimée avec succès',
        color: 'green',
      });
      onUpdate();
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de supprimer la zone',
        color: 'red',
      });
    }
  };

  return (
    <>
      <Stack gap="md">
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            Les zones définissent les pays où vous livrez
          </Text>
          <Button leftSection={<IconPlus size={16} />} onClick={handleAdd}>
            Nouvelle zone
          </Button>
        </Group>

        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Nom</Table.Th>
              <Table.Th>Pays</Table.Th>
              <Table.Th>Statut</Table.Th>
              <Table.Th style={{ width: 100 }}>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {zones.map((zone) => (
              <Table.Tr key={zone.id}>
                <Table.Td>{zone.name}</Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">
                    {zone.countries.length} pays
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={zone.isActive ? 'green' : 'red'} variant="light">
                    {zone.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon
                      variant="subtle"
                      color="blue"
                      onClick={() => handleEdit(zone)}
                    >
                      <IconEdit size={16} />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => handleDelete(zone.id!)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>

      <Modal opened={opened} onClose={close} title={editingZone ? 'Modifier la zone' : 'Nouvelle zone'} size="md">
        <ZoneForm zone={editingZone} onClose={close} onUpdate={onUpdate} />
      </Modal>
    </>
  );
}

function ZoneForm({
  zone,
  onClose,
  onUpdate,
}: {
  zone: ShippingZone | null;
  onClose: () => void;
  onUpdate: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      name: zone?.name || '',
      countries: zone?.countries || [],
      isActive: zone?.isActive ?? true,
    },
    validate: {
      name: (value) => (!value ? 'Nom requis' : null),
      countries: (value) => (value.length === 0 ? 'Sélectionnez au moins un pays' : null),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      if (zone?.id) {
        await updateShippingZone(zone.id, values);
        notifications.show({
          title: 'Zone modifiée',
          message: 'La zone a été modifiée avec succès',
          color: 'green',
        });
      } else {
        await createShippingZone(values);
        notifications.show({
          title: 'Zone créée',
          message: 'La zone a été créée avec succès',
          color: 'green',
        });
      }
      onUpdate();
      onClose();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue',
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
          label="Nom de la zone"
          placeholder="France Métropolitaine"
          required
          {...form.getInputProps('name')}
        />

        <MultiSelect
          label="Pays inclus"
          placeholder="Sélectionnez les pays"
          data={COMMON_COUNTRIES}
          searchable
          required
          {...form.getInputProps('countries')}
        />

        <Switch
          label="Zone active"
          description="Les clients peuvent sélectionner cette zone"
          {...form.getInputProps('isActive', { type: 'checkbox' })}
        />

        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose}>
            Annuler
          </Button>
          <LoadingButton type="submit" loading={loading}>
            {zone ? 'Modifier' : 'Créer'}
          </LoadingButton>
        </Group>
      </Stack>
    </form>
  );
}

// ========== METHODS TAB ==========
function MethodsTab({
  methods,
  zones,
  onUpdate,
}: {
  methods: ShippingMethod[];
  zones: ShippingZone[];
  onUpdate: () => void;
}) {
  const [opened, { open, close }] = useDisclosure(false);
  const [editingMethod, setEditingMethod] = useState<ShippingMethod | null>(null);

  const handleEdit = (method: ShippingMethod) => {
    setEditingMethod(method);
    open();
  };

  const handleAdd = () => {
    setEditingMethod(null);
    open();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette méthode ?')) return;

    try {
      await deleteShippingMethod(id);
      notifications.show({
        title: 'Méthode supprimée',
        message: 'La méthode a été supprimée avec succès',
        color: 'green',
      });
      onUpdate();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de supprimer la méthode',
        color: 'red',
      });
    }
  };

  if (zones.length === 0) {
    return (
      <Alert icon={<IconAlertCircle size={20} />} color="orange" variant="light">
        Vous devez d'abord créer au moins une zone de livraison
      </Alert>
    );
  }

  return (
    <>
      <Stack gap="md">
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            Les méthodes définissent les options de livraison disponibles
          </Text>
          <Button leftSection={<IconPlus size={16} />} onClick={handleAdd}>
            Nouvelle méthode
          </Button>
        </Group>

        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Nom</Table.Th>
              <Table.Th>Transporteur</Table.Th>
              <Table.Th>Zone</Table.Th>
              <Table.Th>Tarif</Table.Th>
              <Table.Th>Délai</Table.Th>
              <Table.Th>Statut</Table.Th>
              <Table.Th style={{ width: 100 }}>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {methods.map((method) => {
              const zone = zones.find((z) => z.id === method.zoneId);
              return (
                <Table.Tr key={method.id}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {method.name}
                    </Text>
                  </Table.Td>
                  <Table.Td>{method.carrier}</Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {zone?.name || 'Zone supprimée'}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    {method.type === 'flat' ? (
                      <Text size="sm">{method.basePrice.toFixed(2)} €</Text>
                    ) : (
                      <Text size="sm" c="dimmed">
                        Variable
                      </Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {method.estimatedDays.min}-{method.estimatedDays.max}j
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={method.isActive ? 'green' : 'red'} variant="light">
                      {method.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(method)}>
                        <IconEdit size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDelete(method.id!)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Stack>

      <Modal
        opened={opened}
        onClose={close}
        title={editingMethod ? 'Modifier la méthode' : 'Nouvelle méthode'}
        size="lg"
      >
        <MethodForm method={editingMethod} zones={zones} onClose={close} onUpdate={onUpdate} />
      </Modal>
    </>
  );
}

function MethodForm({
  method,
  zones,
  onClose,
  onUpdate,
}: {
  method: ShippingMethod | null;
  zones: ShippingZone[];
  onClose: () => void;
  onUpdate: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: {
      name: method?.name || '',
      description: method?.description || '',
      carrier: method?.carrier || '',
      zoneId: method?.zoneId || zones[0]?.id || '',
      type: method?.type || 'flat',
      basePrice: method?.basePrice || 0,
      freeShippingThreshold: method?.freeShippingThreshold || 0,
      minDays: method?.estimatedDays?.min || 2,
      maxDays: method?.estimatedDays?.max || 3,
      trackingAvailable: method?.trackingAvailable ?? true,
      isActive: method?.isActive ?? true,
      priority: method?.priority || 1,
    },
    validate: {
      name: (value) => (!value ? 'Nom requis' : null),
      carrier: (value) => (!value ? 'Transporteur requis' : null),
      zoneId: (value) => (!value ? 'Zone requise' : null),
      basePrice: (value) => (value < 0 ? 'Prix invalide' : null),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setLoading(true);
    try {
      const data: Omit<ShippingMethod, 'id' | 'createdAt' | 'updatedAt'> = {
        name: values.name,
        description: values.description,
        carrier: values.carrier,
        zoneId: values.zoneId,
        type: values.type as 'flat' | 'weight' | 'price',
        basePrice: values.basePrice,
        freeShippingThreshold: values.freeShippingThreshold || undefined,
        estimatedDays: { min: values.minDays, max: values.maxDays },
        trackingAvailable: values.trackingAvailable,
        isActive: values.isActive,
        priority: values.priority,
      };

      if (method?.id) {
        await updateShippingMethod(method.id, data);
        notifications.show({
          title: 'Méthode modifiée',
          message: 'La méthode a été modifiée avec succès',
          color: 'green',
        });
      } else {
        await createShippingMethod(data);
        notifications.show({
          title: 'Méthode créée',
          message: 'La méthode a été créée avec succès',
          color: 'green',
        });
      }
      onUpdate();
      onClose();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue',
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
          label="Nom de la méthode"
          placeholder="Colissimo - Livraison Standard"
          required
          {...form.getInputProps('name')}
        />

        <TextInput
          label="Description"
          placeholder="Livraison à domicile en 2-3 jours"
          {...form.getInputProps('description')}
        />

        <Select
          label="Transporteur"
          placeholder="Sélectionnez"
          data={CARRIERS}
          required
          searchable
          {...form.getInputProps('carrier')}
        />

        <Select
          label="Zone"
          placeholder="Sélectionnez"
          data={zones.map((z) => ({ value: z.id!, label: z.name }))}
          required
          {...form.getInputProps('zoneId')}
        />

        <Select
          label="Type de tarification"
          data={[
            { value: 'flat', label: 'Tarif fixe' },
            { value: 'price', label: 'Par montant du panier' },
            { value: 'weight', label: 'Par poids' },
          ]}
          {...form.getInputProps('type')}
        />

        <NumberInput
          label="Prix de base"
          placeholder="5.90"
          min={0}
          step={0.1}
          decimalScale={2}
          suffix=" €"
          required
          {...form.getInputProps('basePrice')}
        />

        <NumberInput
          label="Livraison gratuite à partir de"
          placeholder="50"
          min={0}
          step={5}
          decimalScale={2}
          suffix=" €"
          description="Laisser 0 pour désactiver"
          {...form.getInputProps('freeShippingThreshold')}
        />

        <Paper p="md" withBorder>
          <Stack gap="sm">
            <Text size="sm" fw={500}>
              Délai de livraison estimé
            </Text>
            <Group grow>
              <NumberInput
                label="Minimum (jours)"
                min={1}
                max={30}
                {...form.getInputProps('minDays')}
              />
              <NumberInput
                label="Maximum (jours)"
                min={1}
                max={30}
                {...form.getInputProps('maxDays')}
              />
            </Group>
          </Stack>
        </Paper>

        <NumberInput
          label="Priorité d'affichage"
          description="Les méthodes avec une priorité plus basse apparaissent en premier"
          min={1}
          max={100}
          {...form.getInputProps('priority')}
        />

        <Switch
          label="Suivi disponible"
          description="Un numéro de suivi sera fourni"
          {...form.getInputProps('trackingAvailable', { type: 'checkbox' })}
        />

        <Switch
          label="Méthode active"
          description="Les clients peuvent sélectionner cette méthode"
          {...form.getInputProps('isActive', { type: 'checkbox' })}
        />

        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose}>
            Annuler
          </Button>
          <LoadingButton type="submit" loading={loading}>
            {method ? 'Modifier' : 'Créer'}
          </LoadingButton>
        </Group>
      </Stack>
    </form>
  );
}
