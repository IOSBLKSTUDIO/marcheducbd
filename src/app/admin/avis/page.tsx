'use client';

import { useState, useEffect } from 'react';
import {
  Stack,
  Title,
  Card,
  Text,
  Group,
  Badge,
  Rating,
  Button,
  Select,
  Loader,
  Center,
  ActionIcon,
  Tooltip,
  Paper,
  Divider,
  Alert,
  Box,
} from '@mantine/core';
import {
  IconCheck,
  IconX,
  IconAlertCircle,
  IconStar,
  IconShieldCheck,
  IconClock,
  IconEye,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import {
  getPendingReviews,
  approveReview,
  rejectReview,
  type Review,
} from '@/lib/services/reviews.service';
import { getProductById } from '@/lib/services/products.service';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [productsMap, setProductsMap] = useState<Record<string, any>>({});

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await getPendingReviews();

      // Charger les produits associés
      const productIds = [...new Set(data.map((r) => r.productId))];
      const products: Record<string, any> = {};

      await Promise.all(
        productIds.map(async (id) => {
          const product = await getProductById(id);
          if (product) {
            products[id] = product;
          }
        })
      );

      setProductsMap(products);
      setReviews(data);
    } catch (error) {
      console.error('Error loading reviews:', error);
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de charger les avis',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleApprove = async (reviewId: string, productId: string) => {
    try {
      await approveReview(reviewId, productId);
      notifications.show({
        title: 'Avis approuvé',
        message: 'L\'avis a été approuvé avec succès',
        color: 'green',
        icon: <IconCheck size={18} />,
      });
      await loadReviews();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible d\'approuver l\'avis',
        color: 'red',
      });
    }
  };

  const handleReject = async (reviewId: string, productId: string) => {
    try {
      await rejectReview(reviewId, productId);
      notifications.show({
        title: 'Avis rejeté',
        message: 'L\'avis a été rejeté',
        color: 'orange',
        icon: <IconX size={18} />,
      });
      await loadReviews();
    } catch (error) {
      notifications.show({
        title: 'Erreur',
        message: 'Impossible de rejeter l\'avis',
        color: 'red',
      });
    }
  };

  const filteredReviews = reviews.filter((review) => {
    if (filter === 'all') return true;
    return review.status === filter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <Badge color="green" variant="light" leftSection={<IconCheck size={14} />}>
            Approuvé
          </Badge>
        );
      case 'rejected':
        return (
          <Badge color="red" variant="light" leftSection={<IconX size={14} />}>
            Rejeté
          </Badge>
        );
      case 'pending':
        return (
          <Badge color="orange" variant="light" leftSection={<IconClock size={14} />}>
            En attente
          </Badge>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Center style={{ minHeight: '400px' }}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Stack gap="lg">
      <div>
        <Title order={1}>Modération des avis</Title>
        <Text c="dimmed" size="sm" mt="xs">
          Gérez et modérez les avis clients
        </Text>
      </div>

      {/* Stats */}
      <Group gap="md">
        <Paper p="md" withBorder style={{ flex: 1 }}>
          <Group gap="xs">
            <IconClock size={20} color="var(--mantine-color-orange-6)" />
            <div>
              <Text size="xs" c="dimmed">
                En attente
              </Text>
              <Text size="xl" fw={700}>
                {reviews.filter((r) => r.status === 'pending').length}
              </Text>
            </div>
          </Group>
        </Paper>
        <Paper p="md" withBorder style={{ flex: 1 }}>
          <Group gap="xs">
            <IconCheck size={20} color="var(--mantine-color-green-6)" />
            <div>
              <Text size="xs" c="dimmed">
                Approuvés
              </Text>
              <Text size="xl" fw={700}>
                {reviews.filter((r) => r.status === 'approved').length}
              </Text>
            </div>
          </Group>
        </Paper>
        <Paper p="md" withBorder style={{ flex: 1 }}>
          <Group gap="xs">
            <IconX size={20} color="var(--mantine-color-red-6)" />
            <div>
              <Text size="xs" c="dimmed">
                Rejetés
              </Text>
              <Text size="xl" fw={700}>
                {reviews.filter((r) => r.status === 'rejected').length}
              </Text>
            </div>
          </Group>
        </Paper>
      </Group>

      {/* Filter */}
      <Select
        label="Filtrer par statut"
        value={filter}
        onChange={(value) => setFilter(value as typeof filter)}
        data={[
          { value: 'all', label: 'Tous les avis' },
          { value: 'pending', label: 'En attente' },
          { value: 'approved', label: 'Approuvés' },
          { value: 'rejected', label: 'Rejetés' },
        ]}
        style={{ maxWidth: 300 }}
      />

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light">
          Aucun avis à afficher pour ce filtre
        </Alert>
      ) : (
        <Stack gap="md">
          {filteredReviews.map((review) => {
            const product = productsMap[review.productId];

            return (
              <Card key={review.id} padding="lg" withBorder>
                <Stack gap="md">
                  {/* Header */}
                  <Group justify="space-between">
                    <Group gap="sm">
                      <Rating value={review.rating} readOnly size="sm" color="yellow" />
                      {review.verified && (
                        <Tooltip label="Achat vérifié">
                          <Badge
                            color="blue"
                            variant="light"
                            leftSection={<IconShieldCheck size={14} />}
                          >
                            Vérifié
                          </Badge>
                        </Tooltip>
                      )}
                      {getStatusBadge(review.status)}
                    </Group>
                    <Text size="xs" c="dimmed">
                      {formatDistanceToNow(review.createdAt.toDate(), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </Text>
                  </Group>

                  {/* Product */}
                  {product && (
                    <Box>
                      <Text size="xs" c="dimmed" mb={4}>
                        Produit
                      </Text>
                      <Text size="sm" fw={500}>
                        {product.name}
                      </Text>
                    </Box>
                  )}

                  {/* User */}
                  <Box>
                    <Text size="xs" c="dimmed" mb={4}>
                      Utilisateur
                    </Text>
                    <Text size="sm">{review.userName}</Text>
                  </Box>

                  <Divider />

                  {/* Review Content */}
                  <div>
                    <Text fw={600} size="md" mb="xs">
                      {review.title}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {review.comment}
                    </Text>
                  </div>

                  {/* Stats */}
                  <Group gap="lg">
                    <Group gap={4}>
                      <IconStar size={16} color="var(--mantine-color-yellow-6)" />
                      <Text size="xs" c="dimmed">
                        {review.helpful} personnes trouvent cet avis utile
                      </Text>
                    </Group>
                    {review.reportCount > 0 && (
                      <Group gap={4}>
                        <IconAlertCircle size={16} color="var(--mantine-color-red-6)" />
                        <Text size="xs" c="red">
                          {review.reportCount} signalement(s)
                        </Text>
                      </Group>
                    )}
                  </Group>

                  {/* Actions */}
                  {review.status === 'pending' && (
                    <>
                      <Divider />
                      <Group justify="flex-end" gap="sm">
                        <Button
                          variant="light"
                          color="red"
                          leftSection={<IconX size={18} />}
                          onClick={() => handleReject(review.id!, review.productId)}
                        >
                          Rejeter
                        </Button>
                        <Button
                          variant="filled"
                          color="green"
                          leftSection={<IconCheck size={18} />}
                          onClick={() => handleApprove(review.id!, review.productId)}
                        >
                          Approuver
                        </Button>
                      </Group>
                    </>
                  )}
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
