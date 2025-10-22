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
  Textarea,
  NumberInput,
  Switch,
  Select,
  ActionIcon,
  Tooltip,
  Alert,
  Grid,
  Card,
  Button,
  Image,
} from '@mantine/core';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconAlertCircle,
  IconSparkles,
  IconPackage,
  IconCheck,
  IconX,
  IconStar,
} from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { modals } from '@mantine/modals';
import { AdminLayout } from '@/components/AdminLayout';
import { LoadingButton } from '@/components/LoadingButton';
import {
  getBundles,
  createBundle,
  updateBundle,
  deleteBundle,
  generateSlug,
  validateBundle,
  initializeDefaultBundles,
  type Bundle,
  type BundleItem,
} from '@/lib/services/bundles.service';
import { getAllProducts } from '@/lib/services/products.service';

export default function BundlesPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [modalOpened, setModalOpened] = useState(false);
  const [editingBundle, setEditingBundle] = useState<Bundle | null>(null);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [bundlesData, productsData] = await Promise.all([getBundles(), getAllProducts()]);
      setBundles(bundlesData);
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading data:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les données',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInitialize = async () => {
    try {
      setInitializing(true);
      await initializeDefaultBundles();
      await loadData();
      notifications.show({
        title: 'Succès',
        message: 'Packs par défaut créés',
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
    setEditingBundle(null);
    setModalOpened(true);
  };

  const handleEdit = (bundle: Bundle) => {
    setEditingBundle(bundle);
    setModalOpened(true);
  };

  const handleDelete = (bundle: Bundle) => {
    modals.openConfirmModal({
      title: 'Supprimer le pack',
      children: (
        <Text size="sm">
          Êtes-vous sûr de vouloir supprimer le pack <strong>{bundle.name}</strong> ? Cette action
          est irréversible.
        </Text>
      ),
      labels: { confirm: 'Supprimer', cancel: 'Annuler' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteBundle(bundle.id!);
          await loadData();
          notifications.show({
            title: 'Succès',
            message: 'Pack supprimé',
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

  const getStatusBadge = (bundle: Bundle) => {
    if (!bundle.isActive) {
      return <Badge color="gray">Inactif</Badge>;
    }
    if (bundle.featured) {
      return (
        <Badge color="yellow" leftSection={<IconStar size={12} />}>
          En vedette
        </Badge>
      );
    }
    return <Badge color="green">Actif</Badge>;
  };

  // Statistics
  const stats = {
    total: bundles.length,
    active: bundles.filter((b) => b.isActive).length,
    featured: bundles.filter((b) => b.featured).length,
    avgSavings: bundles.length > 0
      ? Math.round(
          bundles.reduce((sum, b) => sum + (b.savingsPercentage || 0), 0) / bundles.length
        )
      : 0,
  };

  return (
    <AdminLayout>
      <Container size="xl" py="xl">
        <Stack gap="xl">
          <Group justify="space-between">
            <div>
              <Title order={1}>Packs de Produits</Title>
              <Text c="dimmed" size="sm">
                Créez des offres groupées pour augmenter le panier moyen
              </Text>
            </div>
            <Group>
              {bundles.length === 0 && (
                <LoadingButton
                  onClick={handleInitialize}
                  loading={initializing}
                  leftSection={<IconSparkles size={20} />}
                  variant="light"
                >
                  Initialiser des packs par défaut
                </LoadingButton>
              )}
              <LoadingButton onClick={handleCreate} leftSection={<IconPlus size={20} />}>
                Nouveau pack
              </LoadingButton>
            </Group>
          </Group>

          {/* Statistics Cards */}
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Total packs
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
                    Packs actifs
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
                    En vedette
                  </Text>
                  <Text size="xl" fw={700} c="yellow">
                    {stats.featured}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    Économies moyenne
                  </Text>
                  <Text size="xl" fw={700} c="orange">
                    {stats.avgSavings}%
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>

          {loading ? (
            <Paper p="xl" withBorder>
              <Text ta="center" c="dimmed">
                Chargement...
              </Text>
            </Paper>
          ) : bundles.length === 0 ? (
            <Alert icon={<IconAlertCircle size={20} />} title="Aucun pack" color="blue">
              <Stack gap="sm">
                <Text size="sm">
                  Vous n'avez pas encore créé de packs. Créez des offres groupées pour augmenter vos
                  ventes !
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
                  <LoadingButton onClick={handleCreate} leftSection={<IconPlus size={16} />} size="sm">
                    Créer un pack
                  </LoadingButton>
                </Group>
              </Stack>
            </Alert>
          ) : (
            <Paper withBorder>
              <Table highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Pack</Table.Th>
                    <Table.Th>Produits inclus</Table.Th>
                    <Table.Th>Prix</Table.Th>
                    <Table.Th>Économies</Table.Th>
                    <Table.Th>Statut</Table.Th>
                    <Table.Th>Actions</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {bundles.map((bundle) => (
                    <Table.Tr key={bundle.id}>
                      <Table.Td>
                        <Group gap="sm">
                          {bundle.image && (
                            <Image src={bundle.image} alt={bundle.name} w={40} h={40} radius="sm" />
                          )}
                          <div>
                            <Text fw={600}>{bundle.name}</Text>
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {bundle.description}
                            </Text>
                          </div>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        <Badge variant="light" leftSection={<IconPackage size={12} />}>
                          {bundle.items.length} produit{bundle.items.length > 1 ? 's' : ''}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Stack gap={4}>
                          <Text fw={700} c="greenCBD" size="lg">
                            {bundle.bundlePrice.toFixed(2)} €
                          </Text>
                          {bundle.regularPrice && (
                            <Text size="xs" c="dimmed" td="line-through">
                              {bundle.regularPrice.toFixed(2)} €
                            </Text>
                          )}
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        {bundle.savings && bundle.savings > 0 ? (
                          <Stack gap={4}>
                            <Badge color="orange" variant="filled">
                              -{bundle.savingsPercentage}%
                            </Badge>
                            <Text size="xs" c="dimmed">
                              {bundle.savings.toFixed(2)} € d'économie
                            </Text>
                          </Stack>
                        ) : (
                          <Text size="sm" c="dimmed">
                            Aucune
                          </Text>
                        )}
                      </Table.Td>
                      <Table.Td>{getStatusBadge(bundle)}</Table.Td>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Tooltip label="Modifier">
                            <ActionIcon variant="subtle" color="blue" onClick={() => handleEdit(bundle)}>
                              <IconEdit size={18} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Supprimer">
                            <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(bundle)}>
                              <IconTrash size={18} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
        </Stack>

        <BundleFormModal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          bundle={editingBundle}
          products={products}
          onUpdate={loadData}
        />
      </Container>
    </AdminLayout>
  );
}

interface BundleFormModalProps {
  opened: boolean;
  onClose: () => void;
  bundle: Bundle | null;
  products: any[];
  onUpdate: () => void;
}

function BundleFormModal({ opened, onClose, bundle, products, onUpdate }: BundleFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [bundleItems, setBundleItems] = useState<BundleItem[]>(
    bundle?.items || [{ productId: '', quantity: 1 }]
  );

  const form = useForm({
    initialValues: {
      name: bundle?.name || '',
      description: bundle?.description || '',
      slug: bundle?.slug || '',
      bundlePrice: bundle?.bundlePrice || 0,
      category: bundle?.category || 'packs',
      image: bundle?.image || '',
      isActive: bundle?.isActive ?? true,
      featured: bundle?.featured ?? false,
    },
    validate: {
      name: (value) => (!value || value.length < 3 ? 'Nom trop court' : null),
      description: (value) => (!value || value.length < 10 ? 'Description trop courte' : null),
      slug: (value) => (!value || value.length < 3 ? 'Slug trop court' : null),
      bundlePrice: (value) => (value <= 0 ? 'Prix invalide' : null),
    },
  });

  useEffect(() => {
    if (opened) {
      if (bundle) {
        form.setValues({
          name: bundle.name,
          description: bundle.description,
          slug: bundle.slug,
          bundlePrice: bundle.bundlePrice,
          category: bundle.category,
          image: bundle.image || '',
          isActive: bundle.isActive,
          featured: bundle.featured || false,
        });
        setBundleItems(bundle.items);
      } else {
        form.reset();
        setBundleItems([{ productId: '', quantity: 1 }]);
      }
    }
  }, [opened, bundle]);

  const handleNameChange = (value: string) => {
    form.setFieldValue('name', value);
    if (!bundle) {
      // Auto-générer le slug pour les nouveaux packs
      form.setFieldValue('slug', generateSlug(value));
    }
  };

  const addBundleItem = () => {
    setBundleItems([...bundleItems, { productId: '', quantity: 1 }]);
  };

  const removeBundleItem = (index: number) => {
    if (bundleItems.length > 1) {
      const newItems = bundleItems.filter((_, i) => i !== index);
      setBundleItems(newItems);
    }
  };

  const updateBundleItem = (index: number, field: keyof BundleItem, value: any) => {
    const newItems = [...bundleItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setBundleItems(newItems);
  };

  const calculateRegularPrice = () => {
    let total = 0;
    for (const item of bundleItems) {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        total += product.price * item.quantity;
      }
    }
    return total;
  };

  const calculateSavings = () => {
    const regular = calculateRegularPrice();
    const savings = regular - form.values.bundlePrice;
    const percentage = regular > 0 ? Math.round((savings / regular) * 100) : 0;
    return { savings, percentage };
  };

  const handleSubmit = async (values: typeof form.values) => {
    try {
      setLoading(true);

      // Filtrer les items vides
      const validItems = bundleItems.filter((item) => item.productId && item.quantity > 0);

      if (validItems.length < 2) {
        notifications.show({
          title: 'Erreur',
          message: 'Un pack doit contenir au moins 2 produits',
          color: 'red',
        });
        return;
      }

      const bundleData = {
        name: values.name,
        description: values.description,
        slug: values.slug,
        items: validItems,
        bundlePrice: values.bundlePrice,
        category: values.category,
        image: values.image || undefined,
        isActive: values.isActive,
        featured: values.featured,
      };

      // Valider
      const validation = validateBundle(bundleData);
      if (!validation.valid) {
        notifications.show({
          title: 'Erreur de validation',
          message: validation.errors.join('\n'),
          color: 'red',
        });
        return;
      }

      if (bundle) {
        await updateBundle(bundle.id!, bundleData);
        notifications.show({
          title: 'Succès',
          message: 'Pack modifié',
          color: 'green',
        });
      } else {
        await createBundle(bundleData);
        notifications.show({
          title: 'Succès',
          message: 'Pack créé',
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

  const regularPrice = calculateRegularPrice();
  const { savings, percentage } = calculateSavings();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={bundle ? 'Modifier le pack' : 'Nouveau pack'}
      size="xl"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Nom du pack"
            placeholder="Pack Découverte CBD"
            required
            {...form.getInputProps('name')}
            onChange={(e) => handleNameChange(e.target.value)}
          />

          <Textarea
            label="Description"
            placeholder="Description du pack..."
            minRows={3}
            required
            {...form.getInputProps('description')}
          />

          <TextInput
            label="Slug (URL)"
            placeholder="pack-decouverte-cbd"
            required
            {...form.getInputProps('slug')}
          />

          <TextInput
            label="Image URL (optionnel)"
            placeholder="https://..."
            {...form.getInputProps('image')}
          />

          <Select
            label="Catégorie"
            data={[
              { value: 'packs', label: 'Packs' },
              { value: 'fleurs', label: 'Fleurs CBD' },
              { value: 'huiles', label: 'Huiles CBD' },
              { value: 'resines', label: 'Résines CBD' },
            ]}
            required
            {...form.getInputProps('category')}
          />

          <Stack gap="xs">
            <Group justify="space-between">
              <Text fw={600}>Produits inclus dans le pack</Text>
              <Button size="xs" variant="light" leftSection={<IconPlus size={14} />} onClick={addBundleItem}>
                Ajouter un produit
              </Button>
            </Group>

            {bundleItems.map((item, index) => (
              <Group key={index} align="flex-end">
                <Select
                  label={`Produit ${index + 1}`}
                  placeholder="Sélectionner un produit"
                  data={products.map((p) => ({
                    value: p.id,
                    label: `${p.name} (${p.price.toFixed(2)}€)`,
                  }))}
                  value={item.productId}
                  onChange={(value) => updateBundleItem(index, 'productId', value)}
                  style={{ flex: 1 }}
                  required
                  searchable
                />
                <NumberInput
                  label="Quantité"
                  value={item.quantity}
                  onChange={(value) => updateBundleItem(index, 'quantity', value)}
                  min={1}
                  style={{ width: 100 }}
                  required
                />
                {bundleItems.length > 1 && (
                  <ActionIcon color="red" onClick={() => removeBundleItem(index)} size="lg">
                    <IconX size={18} />
                  </ActionIcon>
                )}
              </Group>
            ))}
          </Stack>

          <NumberInput
            label="Prix du pack"
            placeholder="49.90"
            min={0}
            decimalScale={2}
            suffix=" €"
            required
            {...form.getInputProps('bundlePrice')}
          />

          {regularPrice > 0 && (
            <Alert color={savings > 0 ? 'green' : 'orange'} variant="light">
              <Stack gap="xs">
                <Text size="sm" fw={600}>
                  Prix si acheté séparément : {regularPrice.toFixed(2)} €
                </Text>
                {savings > 0 ? (
                  <>
                    <Text size="sm" c="green" fw={700}>
                      Économie : {savings.toFixed(2)} € ({percentage}%)
                    </Text>
                    <Text size="xs" c="dimmed">
                      Excellent ! Les clients économisent {percentage}% avec ce pack.
                    </Text>
                  </>
                ) : (
                  <Text size="sm" c="orange" fw={600}>
                    Aucune économie. Le prix du pack devrait être inférieur à {regularPrice.toFixed(2)} €
                  </Text>
                )}
              </Stack>
            </Alert>
          )}

          <Switch label="Pack actif" {...form.getInputProps('isActive', { type: 'checkbox' })} />

          <Switch
            label="Mettre en vedette (affiché en priorité)"
            {...form.getInputProps('featured', { type: 'checkbox' })}
          />

          <Group justify="flex-end" mt="md">
            <LoadingButton variant="subtle" onClick={onClose}>
              Annuler
            </LoadingButton>
            <LoadingButton type="submit" loading={loading}>
              {bundle ? 'Modifier' : 'Créer'}
            </LoadingButton>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
