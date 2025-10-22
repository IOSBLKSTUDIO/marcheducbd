'use client';

import { useState, useRef } from 'react';
import {
  Group,
  Text,
  Image,
  Stack,
  Progress,
  ActionIcon,
  Paper,
} from '@mantine/core';
import { LoadingButton } from '@/components/LoadingButton';
import { IconUpload, IconX, IconPhoto } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import {
  uploadProductImage,
  validateImageFile,
  validateImageSize,
} from '@/lib/services/storage.service';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  productId?: string;
  label?: string;
}

export function ImageUpload({
  value,
  onChange,
  productId = 'temp',
  label = 'Image du produit',
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(value || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validation
    if (!validateImageFile(file)) {
      notifications.show({
        title: 'Format invalide',
        message: 'Seuls les formats JPG, PNG et WebP sont acceptés',
        color: 'red',
      });
      return;
    }

    if (!validateImageSize(file, 5)) {
      notifications.show({
        title: 'Fichier trop volumineux',
        message: 'La taille maximale est de 5 Mo',
        color: 'red',
      });
      return;
    }

    // Preview local
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload
    try {
      setUploading(true);
      setProgress(0);

      const url = await uploadProductImage(file, productId, (progressValue) => {
        setProgress(progressValue);
      });

      onChange(url);
      setPreview(url);

      notifications.show({
        title: 'Image uploadée',
        message: 'L\'image a été uploadée avec succès',
        color: 'green',
      });
    } catch (error) {
      console.error('Upload error:', error);
      notifications.show({
        title: 'Erreur d\'upload',
        message: 'Une erreur est survenue lors de l\'upload',
        color: 'red',
      });
      setPreview(null);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Stack gap="md">
      <Text size="sm" fw={500}>
        {label}
      </Text>

      {preview ? (
        <Paper withBorder radius="md" p="md" pos="relative">
          <Group justify="space-between" mb="md">
            <Text size="sm" c="dimmed">
              Aperçu
            </Text>
            <ActionIcon
              color="red"
              variant="subtle"
              onClick={handleRemove}
              disabled={uploading}
            >
              <IconX size={18} />
            </ActionIcon>
          </Group>

          <div
            style={{
              width: '100%',
              height: 200,
              position: 'relative',
              borderRadius: 'var(--mantine-radius-md)',
              overflow: 'hidden',
              background: '#f8f9fa',
            }}
          >
            <Image
              src={preview}
              alt="Preview"
              fit="contain"
              h={200}
              fallbackSrc="https://placehold.co/400x400?text=Image"
            />
          </div>

          {uploading && (
            <Progress
              value={progress}
              mt="md"
              size="sm"
              animated
              color="green"
            />
          )}
        </Paper>
      ) : (
        <Paper
          withBorder
          radius="md"
          p="xl"
          style={{
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: '2px dashed var(--mantine-color-gray-4)',
          }}
          onClick={handleButtonClick}
        >
          <Stack align="center" gap="md">
            <IconPhoto size={48} color="var(--mantine-color-gray-6)" />
            <div>
              <Text ta="center" fw={500} mb={4}>
                Cliquez pour uploader une image
              </Text>
              <Text ta="center" size="sm" c="dimmed">
                JPG, PNG ou WebP (max 5 Mo)
              </Text>
            </div>
            <LoadingButton
              leftSection={<IconUpload size={18} />}
              variant="light"
              disabled={uploading}
            >
              Choisir une image
            </LoadingButton>
          </Stack>
        </Paper>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
    </Stack>
  );
}
