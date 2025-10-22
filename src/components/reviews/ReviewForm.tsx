'use client';

import { useState } from 'react';
import {
  Stack,
  TextInput,
  Textarea,
  Group,
  Text,
  Rating,
  Box,
  Alert,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { IconStar, IconInfoCircle } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';

interface ReviewFormProps {
  productId: string;
  productName: string;
  onSubmit: (rating: number, title: string, comment: string) => Promise<void>;
  onCancel?: () => void;
  initialRating?: number;
  initialTitle?: string;
  initialComment?: string;
  isEdit?: boolean;
}

export function ReviewForm({
  productId,
  productName,
  onSubmit,
  onCancel,
  initialRating = 0,
  initialTitle = '',
  initialComment = '',
  isEdit = false,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating);
  const [title, setTitle] = useState(initialTitle);
  const [comment, setComment] = useState(initialComment);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      notifications.show({
        title: 'Note requise',
        message: 'Veuillez sélectionner une note entre 1 et 5 étoiles',
        color: 'orange',
      });
      return;
    }

    if (!title.trim()) {
      notifications.show({
        title: 'Titre requis',
        message: 'Veuillez ajouter un titre à votre avis',
        color: 'orange',
      });
      return;
    }

    if (comment.trim().length < 10) {
      notifications.show({
        title: 'Commentaire trop court',
        message: 'Votre commentaire doit contenir au moins 10 caractères',
        color: 'orange',
      });
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(rating, title.trim(), comment.trim());

      notifications.show({
        title: isEdit ? 'Avis modifié' : 'Avis publié',
        message: isEdit
          ? 'Votre avis a été modifié avec succès'
          : 'Merci pour votre avis ! Il sera visible après modération.',
        color: 'green',
        icon: <IconStar size={18} />,
      });

      // Réinitialiser le formulaire si ce n'est pas une édition
      if (!isEdit) {
        setRating(0);
        setTitle('');
        setComment('');
      }
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de soumettre votre avis',
        color: 'red',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      style={{
        background: 'var(--mantine-color-gray-0)',
        padding: 'var(--mantine-spacing-lg)',
        borderRadius: 'var(--mantine-radius-md)',
        border: '1px solid var(--mantine-color-gray-3)',
      }}
    >
      <Stack gap="md">
        <div>
          <Text fw={600} size="lg" mb="xs">
            {isEdit ? 'Modifier votre avis' : 'Laisser un avis'}
          </Text>
          <Text size="sm" c="dimmed">
            Partagez votre expérience avec {productName}
          </Text>
        </div>

        {/* Rating */}
        <div>
          <Text fw={500} size="sm" mb="xs">
            Note <span style={{ color: 'var(--mantine-color-red-6)' }}>*</span>
          </Text>
          <Group gap="xs">
            <Rating
              value={rating}
              onChange={setRating}
              size="lg"
              color="yellow"
            />
            {rating > 0 && (
              <Text size="sm" c="dimmed">
                {rating} / 5
              </Text>
            )}
          </Group>
        </div>

        {/* Title */}
        <TextInput
          label="Titre de votre avis"
          placeholder="Résumez votre expérience en quelques mots"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={100}
        />

        {/* Comment */}
        <Textarea
          label="Votre avis"
          placeholder="Décrivez votre expérience avec ce produit (minimum 10 caractères)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
          minRows={4}
          maxRows={8}
          autosize
          maxLength={1000}
        />

        <Text size="xs" c="dimmed" ta="right">
          {comment.length} / 1000 caractères
        </Text>

        <Alert
          icon={<IconInfoCircle size={16} />}
          color="blue"
          variant="light"
        >
          <Text size="xs">
            Votre avis sera visible publiquement après modération. Merci de rester courtois et
            constructif.
          </Text>
        </Alert>

        {/* Actions */}
        <Group justify="flex-end" gap="sm">
          {onCancel && (
            <LoadingButton
              variant="subtle"
              onClick={onCancel}
              disabled={submitting}
            >
              Annuler
            </LoadingButton>
          )}
          <LoadingButton
            type="submit"
            loading={submitting}
            leftSection={<IconStar size={18} />}
          >
            {isEdit ? 'Modifier' : 'Publier mon avis'}
          </LoadingButton>
        </Group>
      </Stack>
    </Box>
  );
}
