'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Button,
  Table,
  Badge,
  ActionIcon,
  Group,
  Text,
  Modal,
  TextInput,
  Textarea,
  Switch,
  NumberInput,
  Select,
  Grid,
  Card,
  Stack,
  Alert,
} from '@mantine/core';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconEye,
  IconEyeOff,
  IconStar,
  IconStarOff,
  IconRefresh,
  IconAlertCircle,
  IconCheck,
} from '@tabler/icons-react';
import { AdminLayout } from '@/components/AdminLayout';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  initializeDefaultCategories,
  getCategoriesSummary,
  updateCategoriesProductCount,
  generateSlug,
  type Category,
} from '@/lib/services/categories.service';
import { notifications } from '@mantine/notifications';
import { useForm } from '@mantine/form';

// Icônes disponibles
const availableIcons = [
  'IconLeaf',
  'IconDroplet',
  'IconDiamond',
  'IconCup',
  'IconSparkles',
  'IconVape',
  'IconTool',
  'IconFlower',
  'IconBottle',
  'IconCandy',
  'IconPill',
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpened, setModalOpened] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [summary, setSummary] = useState({ total: 0, active: 0, featured: 0, withProducts: 0 });

  const form = useForm({
    initialValues: {
      name: '',
      slug: '',
      description: '',
      icon: 'IconLeaf',
      order: 0,
      isActive: true,
      featured: false,
      parentId: '',
      metaTitle: '',
      metaDescription: '',
    },
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);

      const summaryData = await getCategoriesSummary();
      setSummary(summaryData);
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les catégories',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      form.setValues({
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        icon: category.icon || 'IconLeaf',
        order: category.order,
        isActive: category.isActive,
        featured: category.featured || false,
        parentId: category.parentId || '',
        metaTitle: category.metaTitle || '',
        metaDescription: category.metaDescription || '',
      });
    } else {
      setEditingCategory(null);
      form.reset();
      // Définir l'ordre par défaut comme le dernier
      form.setFieldValue('order', categories.length);
    }
    setModalOpened(true);
  };

  const handleCloseModal = () => {
    setModalOpened(false);
    setEditingCategory(null);
    form.reset();
  };

  const handleSubmit = async (values: typeof form.values) => {
    try {
      if (editingCategory?.id) {
        await updateCategory(editingCategory.id, values);
        notifications.show({
          title: 'Succès',
          message: 'Catégorie mise à jour',
          color: 'green',
          icon: <IconCheck />,
        });
      } else {
        await createCategory(values);
        notifications.show({
          title: 'Succès',
          message: 'Catégorie créée',
          color: 'green',
          icon: <IconCheck />,
        });
      }

      handleCloseModal();
      loadCategories();
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Une erreur est survenue',
        color: 'red',
        icon: <IconAlertCircle />,
      });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${name}" ?`)) {
      return;
    }

    try {
      await deleteCategory(id);
      notifications.show({
        title: 'Succès',
        message: 'Catégorie supprimée',
        color: 'green',
        icon: <IconCheck />,
      });
      loadCategories();
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de supprimer cette catégorie',
        color: 'red',
        icon: <IconAlertCircle />,
      });
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      if (category.id) {
        await updateCategory(category.id, { isActive: !category.isActive });
        loadCategories();
        notifications.show({
          title: 'Succès',
          message: `Catégorie ${!category.isActive ? 'activée' : 'désactivée'}`,
          color: 'green',
        });
      }
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de modifier le statut',
        color: 'red',
      });
    }
  };

  const handleToggleFeatured = async (category: Category) => {
    try {
      if (category.id) {
        await updateCategory(category.id, { featured: !category.featured });
        loadCategories();
        notifications.show({
          title: 'Succès',
          message: `Catégorie ${!category.featured ? 'mise en avant' : 'retirée'}`,
          color: 'green',
        });
      }
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de modifier la mise en avant',
        color: 'red',
      });
    }
  };

  const handleInitializeCategories = async () => {
    if (!confirm('Initialiser les catégories par défaut ? Cela créera 7 catégories.')) {
      return;
    }

    try {
      await initializeDefaultCategories();
      notifications.show({
        title: 'Succès',
        message: 'Catégories par défaut créées',
        color: 'green',
        icon: <IconCheck />,
      });
      loadCategories();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Certaines catégories existent peut-être déjà',
        color: 'orange',
      });
    }
  };

  const handleUpdateProductCount = async () => {
    try {
      await updateCategoriesProductCount();
      notifications.show({
        title: 'Succès',
        message: 'Compteurs de produits mis à jour',
        color: 'green',
        icon: <IconCheck />,
      });
      loadCategories();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de mettre à jour les compteurs',
        color: 'red',
      });
    }
  };

  const handleGenerateSlug = () => {
    const name = form.values.name;
    if (name) {
      form.setFieldValue('slug', generateSlug(name));
    }
  };

  return (
    <AdminLayout>
      <Container size="xl" py="xl">
        <Stack gap="xl">
          {/* En-tête */}
          <Group justify="space-between">
            <div>
              <Title order={1}>Catégories</Title>
              <Text c="dimmed" size="sm">
                Gérez les catégories de produits
              </Text>
            </div>
            <Group>
              <Button
                leftSection={<IconRefresh size={18} />}
                variant="light"
                onClick={handleUpdateProductCount}
              >
                MAJ Compteurs
              </Button>
              <Button
                leftSection={<IconPlus size={18} />}
                onClick={() => handleOpenModal()}
              >
                Nouvelle catégorie
              </Button>
            </Group>
          </Group>

          {/* Statistiques */}
          <Grid>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="sm" c="dimmed">
                    Total catégories
                  </Text>
                  <Text size="xl" fw={700}>
                    {summary.total}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="sm" c="dimmed">
                    Actives
                  </Text>
                  <Text size="xl" fw={700} c="green">
                    {summary.active}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="sm" c="dimmed">
                    En vedette
                  </Text>
                  <Text size="xl" fw={700} c="blue">
                    {summary.featured}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
            <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
              <Card withBorder>
                <Stack gap="xs">
                  <Text size="sm" c="dimmed">
                    Avec produits
                  </Text>
                  <Text size="xl" fw={700} c="violet">
                    {summary.withProducts}
                  </Text>
                </Stack>
              </Card>
            </Grid.Col>
          </Grid>

          {/* Initialisation */}
          {categories.length === 0 && !loading && (
            <Alert
              icon={<IconAlertCircle />}
              title="Aucune catégorie"
              color="blue"
            >
              <Text size="sm" mb="md">
                Vous n'avez pas encore de catégories. Voulez-vous initialiser les catégories par défaut ?
              </Text>
              <Button size="sm" onClick={handleInitializeCategories}>
                Initialiser les catégories
              </Button>
            </Alert>
          )}

          {/* Tableau */}
          <Card withBorder>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ordre</Table.Th>
                  <Table.Th>Catégorie</Table.Th>
                  <Table.Th>Slug</Table.Th>
                  <Table.Th>Produits</Table.Th>
                  <Table.Th>Statut</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {categories.map((category) => (
                  <Table.Tr key={category.id}>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {category.order}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        {category.icon && (
                          <Text size="sm" c="dimmed">
                            {category.icon}
                          </Text>
                        )}
                        <div>
                          <Text fw={500}>{category.name}</Text>
                          {category.description && (
                            <Text size="xs" c="dimmed" lineClamp={1}>
                              {category.description}
                            </Text>
                          )}
                        </div>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="gray">
                        {category.slug}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="filled" color="blue">
                        {category.productCount || 0}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Badge color={category.isActive ? 'green' : 'gray'}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {category.featured && (
                          <Badge color="yellow" leftSection="⭐">
                            Vedette
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon
                          variant="light"
                          color={category.isActive ? 'orange' : 'green'}
                          onClick={() => handleToggleActive(category)}
                          title={category.isActive ? 'Désactiver' : 'Activer'}
                        >
                          {category.isActive ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                        </ActionIcon>
                        <ActionIcon
                          variant="light"
                          color={category.featured ? 'gray' : 'yellow'}
                          onClick={() => handleToggleFeatured(category)}
                          title={category.featured ? 'Retirer de la vedette' : 'Mettre en vedette'}
                        >
                          {category.featured ? <IconStarOff size={18} /> : <IconStar size={18} />}
                        </ActionIcon>
                        <ActionIcon
                          variant="light"
                          color="blue"
                          onClick={() => handleOpenModal(category)}
                        >
                          <IconEdit size={18} />
                        </ActionIcon>
                        <ActionIcon
                          variant="light"
                          color="red"
                          onClick={() => category.id && handleDelete(category.id, category.name)}
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Stack>
      </Container>

      {/* Modal Formulaire */}
      <Modal
        opened={modalOpened}
        onClose={handleCloseModal}
        title={editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        size="lg"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput
              label="Nom"
              placeholder="Fleurs CBD"
              required
              {...form.getInputProps('name')}
              onChange={(e) => {
                form.getInputProps('name').onChange(e);
                if (!editingCategory) {
                  form.setFieldValue('slug', generateSlug(e.target.value));
                }
              }}
            />

            <TextInput
              label="Slug"
              placeholder="fleurs"
              description="URL-friendly (généré automatiquement)"
              required
              {...form.getInputProps('slug')}
              rightSection={
                <Button size="xs" variant="subtle" onClick={handleGenerateSlug}>
                  Auto
                </Button>
              }
            />

            <Textarea
              label="Description"
              placeholder="Description de la catégorie..."
              rows={3}
              {...form.getInputProps('description')}
            />

            <Grid>
              <Grid.Col span={6}>
                <Select
                  label="Icône"
                  data={availableIcons.map((icon) => ({ value: icon, label: icon }))}
                  {...form.getInputProps('icon')}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <NumberInput
                  label="Ordre"
                  description="Plus petit = premier"
                  min={0}
                  {...form.getInputProps('order')}
                />
              </Grid.Col>
            </Grid>

            <Select
              label="Catégorie parente"
              placeholder="Aucune (catégorie racine)"
              data={categories
                .filter((c) => c.id !== editingCategory?.id)
                .map((c) => ({ value: c.id || '', label: c.name }))}
              clearable
              {...form.getInputProps('parentId')}
            />

            <Grid>
              <Grid.Col span={6}>
                <Switch
                  label="Active"
                  description="Visible sur le site"
                  {...form.getInputProps('isActive', { type: 'checkbox' })}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Switch
                  label="En vedette"
                  description="Affichée sur la page d'accueil"
                  {...form.getInputProps('featured', { type: 'checkbox' })}
                />
              </Grid.Col>
            </Grid>

            <TextInput
              label="Meta Title (SEO)"
              placeholder="Titre pour les moteurs de recherche"
              {...form.getInputProps('metaTitle')}
            />

            <Textarea
              label="Meta Description (SEO)"
              placeholder="Description pour les moteurs de recherche"
              rows={2}
              {...form.getInputProps('metaDescription')}
            />

            <Group justify="flex-end" mt="md">
              <Button variant="subtle" onClick={handleCloseModal}>
                Annuler
              </Button>
              <Button type="submit">
                {editingCategory ? 'Mettre à jour' : 'Créer'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </AdminLayout>
  );
}
