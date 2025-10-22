'use client';

import { useState } from 'react';
import {
  Stack,
  Group,
  Text,
  Rating,
  Progress,
  Card,
  Divider,
  Select,
  Center,
  Loader,
  Alert,
  Box,
  Collapse,
  Title,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconStar,
  IconStarFilled,
  IconAlertCircle,
  IconChevronDown,
  IconChevronUp,
} from '@tabler/icons-react';
import { useProductReviews, useCanReview } from '@/lib/hooks/useReviews';
import { useAuth } from '@/lib/AuthContext';
import { ReviewCard } from './ReviewCard';
import { ReviewForm } from './ReviewForm';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'helpful'>('recent');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const {
    reviews,
    stats,
    userReview,
    loading,
    error,
    reviewCount,
    averageRating,
    hasUserReviewed,
    addReview,
    updateReview,
    deleteReview,
    markAsHelpful,
    report,
    refresh,
  } = useProductReviews(productId, sortBy);

  const { canReview, loading: canReviewLoading, reason: cannotReviewReason } = useCanReview(productId);

  const handleAddReview = async (rating: number, title: string, comment: string) => {
    await addReview(rating, title, comment);
    setShowReviewForm(false);
    refresh();
  };

  const handleEditReview = async (rating: number, title: string, comment: string) => {
    if (userReview?.id) {
      await updateReview(userReview.id, rating, title, comment);
      setShowReviewForm(false);
      refresh();
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    await deleteReview(reviewId);
    refresh();
  };

  if (loading) {
    return (
      <Card padding="xl">
        <Center style={{ minHeight: '200px' }}>
          <Loader size="lg" />
        </Center>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert
        icon={<IconAlertCircle size={16} />}
        title="Erreur"
        color="red"
        variant="light"
      >
        Impossible de charger les avis. Veuillez réessayer plus tard.
      </Alert>
    );
  }

  const getRatingDistributionPercentage = (star: number) => {
    if (!stats || stats.totalReviews === 0) return 0;
    return Math.round((stats.ratingDistribution[star as 1 | 2 | 3 | 4 | 5] / stats.totalReviews) * 100);
  };

  return (
    <Stack gap="xl" id="reviews">
      <Divider />

      {/* Header */}
      <div>
        <Title order={2} mb="md">
          Avis clients
        </Title>
        <Text c="dimmed" size="sm">
          Découvrez ce que nos clients pensent de ce produit
        </Text>
      </div>

      {/* Rating Summary */}
      <Card padding="xl" radius="md" withBorder>
        <Group align="flex-start" gap="xl">
          {/* Average Rating */}
          <Box style={{ textAlign: 'center', minWidth: 200 }}>
            <Text size="64px" fw={900} lh={1} c="greenCBD">
              {averageRating.toFixed(1)}
            </Text>
            <Rating
              value={averageRating}
              fractions={2}
              readOnly
              size="lg"
              color="yellow"
              mt="xs"
            />
            <Text size="sm" c="dimmed" mt="xs">
              {reviewCount} avis
            </Text>
          </Box>

          {/* Rating Distribution */}
          {stats && stats.totalReviews > 0 && (
            <Stack gap="xs" style={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map((star) => (
                <Group key={star} gap="xs">
                  <Group gap={4} style={{ minWidth: 60 }}>
                    <Text size="sm" fw={500}>
                      {star}
                    </Text>
                    <IconStarFilled size={14} color="var(--mantine-color-yellow-6)" />
                  </Group>
                  <Progress
                    value={getRatingDistributionPercentage(star)}
                    size="sm"
                    color="yellow"
                    style={{ flex: 1 }}
                  />
                  <Text size="xs" c="dimmed" style={{ minWidth: 40, textAlign: 'right' }}>
                    {stats.ratingDistribution[star as 1 | 2 | 3 | 4 | 5]}
                  </Text>
                </Group>
              ))}
            </Stack>
          )}
        </Group>
      </Card>

      {/* Add Review Section */}
      {user && (
        <Card padding="md" radius="md" withBorder>
          {!hasUserReviewed && !showReviewForm && (
            <Group justify="space-between" align="center">
              <div>
                <Text fw={600} size="md">
                  Vous avez acheté ce produit ?
                </Text>
                <Text size="sm" c="dimmed">
                  Partagez votre expérience avec la communauté
                </Text>
              </div>
              <LoadingButton
                leftSection={<IconStar size={18} />}
                onClick={() => setShowReviewForm(true)}
                disabled={!canReview && !canReviewLoading}
              >
                Laisser un avis
              </LoadingButton>
            </Group>
          )}

          {!canReview && !canReviewLoading && !hasUserReviewed && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="orange"
              variant="light"
              mt="md"
            >
              {cannotReviewReason}
            </Alert>
          )}

          <Collapse in={showReviewForm && !hasUserReviewed}>
            <Box mt="md">
              <ReviewForm
                productId={productId}
                productName={productName}
                onSubmit={handleAddReview}
                onCancel={() => setShowReviewForm(false)}
              />
            </Box>
          </Collapse>
        </Card>
      )}

      {/* Reviews List */}
      <div>
        <Group justify="space-between" align="center" mb="lg">
          <Text fw={600} size="lg">
            {reviewCount} avis
          </Text>
          <Select
            value={sortBy}
            onChange={(value) => setSortBy(value as 'recent' | 'rating' | 'helpful')}
            data={[
              { value: 'recent', label: 'Plus récents' },
              { value: 'rating', label: 'Meilleures notes' },
              { value: 'helpful', label: 'Plus utiles' },
            ]}
            style={{ width: 180 }}
          />
        </Group>

        {reviews.length === 0 ? (
          <Card padding="xl" ta="center">
            <IconStar
              size={64}
              stroke={1}
              color="var(--mantine-color-dimmed)"
            />
            <Text fw={600} size="lg" mt="md" c="dimmed">
              Aucun avis pour le moment
            </Text>
            <Text size="sm" c="dimmed" mt="xs">
              Soyez le premier à partager votre expérience !
            </Text>
          </Card>
        ) : (
          <Stack gap="md">
            <AnimatePresence>
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  isOwnReview={user?.uid === review.userId}
                  onMarkHelpful={markAsHelpful}
                  onReport={report}
                  onEdit={() => {
                    // Pour l'édition, on pourrait ouvrir un modal ou un drawer
                    // Pour simplifier, on peut juste dire à l'utilisateur de supprimer et recréer
                    alert('La modification des avis sera bientôt disponible');
                  }}
                  onDelete={handleDeleteReview}
                />
              ))}
            </AnimatePresence>
          </Stack>
        )}
      </div>
    </Stack>
  );
}
