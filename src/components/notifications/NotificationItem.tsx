'use client';

import { Group, Text, ActionIcon, Box, Stack } from '@mantine/core';
import { IconCheck, IconTrash, IconExternalLink } from '@tabler/icons-react';
import type { Notification } from '@/lib/services/notifications.service';
import { useRouter } from 'next/navigation';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export function NotificationItem({ notification, onMarkAsRead, onDelete }: NotificationItemProps) {
  const router = useRouter();

  const handleClick = () => {
    if (!notification.read) {
      onMarkAsRead(notification.id!);
    }

    if (notification.link) {
      router.push(notification.link);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return '';
    const date = timestamp.toDate();
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes}m`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;

    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
    }).format(date);
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      order: 'blue',
      stock: 'green',
      promotion: 'pink',
      loyalty: 'yellow',
      review: 'grape',
      system: 'gray',
      shipping: 'cyan',
    };

    return colors[type] || 'gray';
  };

  return (
    <Box
      p="md"
      style={{
        cursor: notification.link ? 'pointer' : 'default',
        background: notification.read ? 'transparent' : 'var(--mantine-color-blue-0)',
        borderLeft: !notification.read ? '3px solid var(--mantine-color-blue-6)' : 'none',
        transition: 'background 0.2s',
        ':hover': {
          background: 'var(--mantine-color-gray-0)',
        },
      }}
      onClick={handleClick}
    >
      <Group justify="space-between" align="flex-start" gap="xs">
        <Group gap="sm" style={{ flex: 1 }}>
          {/* Icon */}
          <Text size="24px">{notification.icon}</Text>

          {/* Content */}
          <Stack gap={4} style={{ flex: 1 }}>
            <Group gap="xs">
              <Text size="sm" fw={600} lineClamp={1}>
                {notification.title}
              </Text>
              {notification.link && (
                <IconExternalLink size={12} color="var(--mantine-color-dimmed)" />
              )}
            </Group>
            <Text size="xs" c="dimmed" lineClamp={2}>
              {notification.message}
            </Text>
            <Text size="xs" c="dimmed">
              {formatDate(notification.createdAt)}
            </Text>
          </Stack>
        </Group>

        {/* Actions */}
        <Group gap={4}>
          {!notification.read && (
            <ActionIcon
              variant="subtle"
              size="sm"
              color="blue"
              onClick={(e) => {
                e.stopPropagation();
                onMarkAsRead(notification.id!);
              }}
              title="Marquer comme lu"
            >
              <IconCheck size={14} />
            </ActionIcon>
          )}
          <ActionIcon
            variant="subtle"
            size="sm"
            color="red"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(notification.id!);
            }}
            title="Supprimer"
          >
            <IconTrash size={14} />
          </ActionIcon>
        </Group>
      </Group>
    </Box>
  );
}
