'use client';

import { useState } from 'react';
import {
  Card,
  Group,
  Text,
  Rating,
  Badge,
  Stack,
  ActionIcon,
  Menu,
  Modal,
  Textarea,
  Box,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import {
  IconThumbUp,
  IconDots,
  IconFlag,
  IconEdit,
  IconTrash,
  IconShieldCheck,
} from '@tabler/icons-react';
import { Review } from '@/lib/services/reviews.service';
import { notifications } from '@mantine/notifications';
import { motion } from 'framer-motion';

interface ReviewCardProps {
  review: Review;
  isOwnReview?: boolean;
  onMarkHelpful?: (reviewId: string) => Promise<void>;
  onReport?: (reviewId: string, reason: string) => Promise<void>;
  onEdit?: (reviewId: string) => void;
  onDelete?: (reviewId: string) => Promise<void>;
}

export function ReviewCard({
  review,
  isOwnReview = false,
  onMarkHelpful,
  onReport,
  onEdit,
  onDelete,
}: ReviewCardProps) {
  const [helpfulLoading, setHelpfulLoading] = useState(false);
  const [reportModalOpened, setReportModalOpened] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleMarkHelpful = async () => {
    if (!onMarkHelpful) return;

    try {
      setHelpfulLoading(true);
      await onMarkHelpful(review.id!);
      notifications.show({
        title: 'Merci !',
        message: 'Votre avis a été pris en compte',
        color: 'blue',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de marquer cet avis comme utile',
        color: 'red',
      });
    } finally {
      setHelpfulLoading(false);
    }
  };

  const handleReport = async () => {
    if (!onReport || !reportReason.trim()) {
      notifications.show({
        title: 'Raison requise',
        message: 'Veuillez indiquer la raison du signalement',
        color: 'orange',
      });
      return;
    }

    try {
      setReportLoading(true);
      await onReport(review.id!, reportReason.trim());
      notifications.show({
        title: 'Avis signalé',
        message: 'Merci, notre équipe va examiner cet avis',
        color: 'blue',
      });
      setReportModalOpened(false);
      setReportReason('');
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de signaler cet avis',
        color: 'red',
      });
    } finally {
      setReportLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    if (!confirm('Êtes-vous sûr de vouloir supprimer votre avis ?')) {
      return;
    }

    try {
      setDeleteLoading(true);
      await onDelete(review.id!);
      notifications.show({
        title: 'Avis supprimé',
        message: 'Votre avis a été supprimé avec succès',
        color: 'blue',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de supprimer cet avis',
        color: 'red',
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          padding="lg"
          radius="md"
          withBorder
          style={{
            background: isOwnReview
              ? 'var(--mantine-color-blue-0)'
              : 'var(--mantine-color-white)',
          }}
        >
          <Stack gap="md">
            {/* Header */}
            <Group justify="space-between" align="flex-start">
              <div style={{ flex: 1 }}>
                <Group gap="xs" mb="xs">
                  <Text fw={600} size="md">
                    {review.userName}
                  </Text>
                  {review.verified && (
                    <Badge
                      size="sm"
                      variant="light"
                      color="green"
                      leftSection={<IconShieldCheck size={12} />}
                    >
                      Achat vérifié
                    </Badge>
                  )}
                  {isOwnReview && (
                    <Badge size="sm" variant="light" color="blue">
                      Votre avis
                    </Badge>
                  )}
                </Group>
                <Group gap="xs">
                  <Rating value={review.rating} readOnly size="sm" color="yellow" />
                  <Text size="sm" c="dimmed">
                    {formatDate(review.createdAt)}
                  </Text>
                </Group>
              </div>

              {/* Menu */}
              <Menu position="bottom-end" shadow="md">
                <Menu.Target>
                  <ActionIcon variant="subtle" color="gray">
                    <IconDots size={18} />
                  </ActionIcon>
                </Menu.Target>

                <Menu.Dropdown>
                  {isOwnReview ? (
                    <>
                      <Menu.Item
                        leftSection={<IconEdit size={16} />}
                        onClick={() => onEdit?.(review.id!)}
                      >
                        Modifier
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<IconTrash size={16} />}
                        color="red"
                        onClick={handleDelete}
                        disabled={deleteLoading}
                      >
                        Supprimer
                      </Menu.Item>
                    </>
                  ) : (
                    <Menu.Item
                      leftSection={<IconFlag size={16} />}
                      color="orange"
                      onClick={() => setReportModalOpened(true)}
                    >
                      Signaler
                    </Menu.Item>
                  )}
                </Menu.Dropdown>
              </Menu>
            </Group>

            {/* Title */}
            <Text fw={600} size="md">
              {review.title}
            </Text>

            {/* Comment */}
            <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
              {review.comment}
            </Text>

            {/* Footer */}
            <Group justify="space-between">
              <Group gap="xs">
                <LoadingButton
                  variant="subtle"
                  size="xs"
                  leftSection={<IconThumbUp size={16} />}
                  onClick={handleMarkHelpful}
                  loading={helpfulLoading}
                  disabled={isOwnReview}
                >
                  Utile ({review.helpful})
                </LoadingButton>
              </Group>

              {review.updatedAt.toMillis() !== review.createdAt.toMillis() && (
                <Text size="xs" c="dimmed" fs="italic">
                  Modifié le {formatDate(review.updatedAt)}
                </Text>
              )}
            </Group>
          </Stack>
        </Card>
      </motion.div>

      {/* Report Modal */}
      <Modal
        opened={reportModalOpened}
        onClose={() => setReportModalOpened(false)}
        title="Signaler cet avis"
        centered
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Aidez-nous à maintenir une communauté respectueuse. Veuillez indiquer la raison de
            votre signalement.
          </Text>

          <Textarea
            placeholder="Exemple : Contenu inapproprié, spam, faux avis..."
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            minRows={3}
            maxRows={5}
            autosize
            required
          />

          <Group justify="flex-end" gap="sm">
            <LoadingButton
              variant="subtle"
              onClick={() => setReportModalOpened(false)}
              disabled={reportLoading}
            >
              Annuler
            </LoadingButton>
            <LoadingButton
              color="orange"
              onClick={handleReport}
              loading={reportLoading}
              leftSection={<IconFlag size={16} />}
            >
              Signaler
            </LoadingButton>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
