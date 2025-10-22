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
  TextInput,
  Modal,
  NumberInput,
  Textarea,
  Select,
  Grid,
  Loader,
  Center,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { useForm } from '@mantine/form';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconSearch,
} from '@tabler/icons-react';
import { useProducts } from '@/lib/hooks/useProducts';
import { addProduct, updateProduct, deleteProduct } from '@/lib/services/products.service';
import { Product } from '@/types';
import { ImageUpload } from '@/components/ImageUpload';
import { getActiveCategories, type Category } from '@/lib/services/categories.service';

export default function AdminProduitsPage() {
  const { products, loading } = useProducts();
  const [opened, { open, close }] = useDisclosure(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Charger les catégories depuis Firestore
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getActiveCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
        notifications.show({
          title: 'Erreur',
          message: 'Impossible de charger les catégories',
          color: 'red',
        });
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  const form = useForm({
    initialValues: {
      name: '',
      description: '',
      price: 0,
      category: '',
      image: '',
      stock: 0,
      thcContent: 0.2,
      cbdContent: 10,
      rating: 0,
      reviews: 0,
      featured: false,
    },
    validate: {
      name: (value) => (value.length < 3 ? 'Le nom doit contenir au moins 3 caractères' : null),
      description: (value) => (value.length < 10 ? 'La description doit contenir au moins 10 caractères' : null),
      price: (value) => (value <= 0 ? 'Le prix doit être supérieur à 0' : null),
      stock: (value) => (value < 0 ? 'Le stock ne peut pas être négatif' : null),
      thcContent: (value) => (value >= 0.3 ? 'Le taux de THC doit être inférieur à 0.3%' : null),
      cbdContent: (value) => (value <= 0 || value > 100 ? 'Le taux de CBD doit être entre 0 et 100%' : null),
    },
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    form.reset();
    open();
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    form.setValues({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image || '',
      stock: product.stock,
      thcContent: product.thcContent,
      cbdContent: product.cbdContent,
      rating: product.rating || 0,
      reviews: product.reviews || 0,
      featured: product.featured || false,
    });
    open();
  };

  const handleSubmit = async (values: typeof form.values) => {
    setSubmitting(true);
    try {
      if (editingProduct) {
        // Mise à jour
        await updateProduct(editingProduct.id, values);
        notifications.show({
          title: 'Produit modifié',
          message: 'Le produit a été modifié avec succès',
          color: 'green',
        });
      } else {
        // Création
        await addProduct(values);
        notifications.show({
          title: 'Produit ajouté',
          message: 'Le produit a été ajouté avec succès',
          color: 'green',
        });
      }
      close();
      form.reset();
    } catch (error) {
      console.error('Error saving product:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de l\'enregistrement',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${name}" ?`)) {
      return;
    }

    try {
      await deleteProduct(id);
      notifications.show({
        title: 'Produit supprimé',
        message: 'Le produit a été supprimé avec succès',
        color: 'green',
      });
    } catch (error) {
      console.error('Error deleting product:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Une erreur est survenue lors de la suppression',
        color: 'red',
      });
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Trouver le nom de la catégorie à partir du slug
  const getCategoryLabel = (categorySlug: string) => {
    const category = categories.find((c) => c.slug === categorySlug);
    return category?.name || categorySlug;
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
        <Group justify="space-between" align="center">
          <div>
            <Title order={1}>Gestion des produits</Title>
            <Text c="dimmed" size="lg" mt="xs">
              {products.length} produits au total
            </Text>
          </div>
          <LoadingButton leftSection={<IconPlus size={20} />} onClick={handleOpenAdd}>
            Ajouter un produit
          </LoadingButton>
        </Group>

        <TextInput
          placeholder="Rechercher un produit..."
          leftSection={<IconSearch size={20} />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.currentTarget.value)}
        />

        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Image</Table.Th>
              <Table.Th>Nom</Table.Th>
              <Table.Th>Catégorie</Table.Th>
              <Table.Th>Prix</Table.Th>
              <Table.Th>Stock</Table.Th>
              <Table.Th>CBD/THC</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredProducts.map((product) => (
              <Table.Tr key={product.id}>
                <Table.Td>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 'var(--mantine-radius-sm)',
                      background: product.image ? 'transparent' : 'var(--gradient-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Text size="xs" c="dimmed">
                        N/A
                      </Text>
                    )}
                  </div>
                </Table.Td>
                <Table.Td>
                  <Text fw={500}>{product.name}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge variant="light" color="greenCBD">
                    {getCategoryLabel(product.category)}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text fw={600}>{product.price.toFixed(2)} €</Text>
                </Table.Td>
                <Table.Td>
                  <Badge
                    color={product.stock > 20 ? 'green' : product.stock > 0 ? 'orange' : 'red'}
                    variant="light"
                  >
                    {product.stock}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Badge size="xs" color="green" variant="dot">
                      CBD {product.cbdContent}%
                    </Badge>
                    <Badge size="xs" color="gray" variant="dot">
                      THC {'<'}{product.thcContent}%
                    </Badge>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <ActionIcon
                      variant="light"
                      color="blue"
                      onClick={() => handleOpenEdit(product)}
                    >
                      <IconEdit size={18} />
                    </ActionIcon>
                    <ActionIcon
                      variant="light"
                      color="red"
                      onClick={() => handleDelete(product.id, product.name)}
                    >
                      <IconTrash size={18} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {filteredProducts.length === 0 && (
          <Text ta="center" c="dimmed" py={40}>
            Aucun produit trouvé
          </Text>
        )}
      </Stack>

      <Modal
        opened={opened}
        onClose={close}
        title={editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
        size="xl"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <ImageUpload
              value={form.values.image}
              onChange={(url) => form.setFieldValue('image', url)}
              productId={editingProduct?.id || 'temp'}
              label="Image du produit"
            />

            <Grid>
              <Grid.Col span={12}>
                <TextInput
                  label="Nom du produit"
                  placeholder="Huile CBD 10%"
                  required
                  {...form.getInputProps('name')}
                />
              </Grid.Col>

              <Grid.Col span={12}>
                <Textarea
                  label="Description"
                  placeholder="Description détaillée du produit"
                  required
                  minRows={3}
                  {...form.getInputProps('description')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Select
                  label="Catégorie"
                  placeholder="Sélectionner une catégorie"
                  required
                  disabled={loadingCategories}
                  data={categories.map((cat) => ({
                    value: cat.slug,
                    label: cat.name,
                  }))}
                  {...form.getInputProps('category')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <NumberInput
                  label="Prix (€)"
                  placeholder="39.90"
                  required
                  min={0}
                  step={0.1}
                  decimalScale={2}
                  {...form.getInputProps('price')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <NumberInput
                  label="Stock disponible"
                  placeholder="50"
                  required
                  min={0}
                  {...form.getInputProps('stock')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <Select
                  label="Produit en vedette"
                  data={[
                    { value: 'true', label: 'Oui' },
                    { value: 'false', label: 'Non' },
                  ]}
                  value={form.values.featured ? 'true' : 'false'}
                  onChange={(value) => form.setFieldValue('featured', value === 'true')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <NumberInput
                  label="Teneur en CBD (%)"
                  placeholder="10"
                  required
                  min={0}
                  max={100}
                  step={0.1}
                  decimalScale={1}
                  {...form.getInputProps('cbdContent')}
                />
              </Grid.Col>

              <Grid.Col span={6}>
                <NumberInput
                  label="Teneur en THC (%)"
                  placeholder="0.2"
                  description="Doit être < 0.3% (légal en France)"
                  required
                  min={0}
                  max={0.3}
                  step={0.01}
                  decimalScale={2}
                  {...form.getInputProps('thcContent')}
                />
              </Grid.Col>
            </Grid>

            <Group justify="flex-end" mt="md">
              <LoadingButton variant="subtle" onClick={close} disabled={submitting}>
                Annuler
              </LoadingButton>
              <LoadingButton type="submit" loading={submitting}>
                {editingProduct ? 'Modifier' : 'Ajouter'}
              </LoadingButton>
            </Group>
          </Stack>
        </form>
      </Modal>
    </>
  );
}
