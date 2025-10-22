'use client';

import { useState } from 'react';
import {
  Indicator,
  ActionIcon,
  Popover,
  Stack,
  Text,
  Group,
  ScrollArea,
  Box,
  Badge,
  Divider,
  Button,
  Center,
  Loader,
} from '@mantine/core';
import { IconBell, IconCheck, IconTrash, IconBellOff } from '@tabler/icons-react';
import { useNotifications } from '@/lib/hooks/useNotifications';
import { notifications as mantineNotifications } from '@mantine/notifications';
import { NotificationItem } from './NotificationItem';

export function NotificationCenter() {
  const [opened, setOpened] = useState(false);
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteOne,
    deleteAllRead,
  } = useNotifications(true); // Auto-refresh activé

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId);
    } catch (error) {
      mantineNotifications.show({
        title: 'Erreur',
        message: 'Impossible de marquer comme lu',
        color: 'red',
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      mantineNotifications.show({
        title: 'Notifications marquées',
        message: 'Toutes vos notifications ont été marquées comme lues',
        color: 'blue',
      });
    } catch (error) {
      mantineNotifications.show({
        title: 'Erreur',
        message: 'Impossible de marquer toutes les notifications',
        color: 'red',
      });
    }
  };

  const handleDelete = async (notificationId: string) => {
    try {
      await deleteOne(notificationId);
    } catch (error) {
      mantineNotifications.show({
        title: 'Erreur',
        message: 'Impossible de supprimer la notification',
        color: 'red',
      });
    }
  };

  const handleDeleteAllRead = async () => {
    try {
      await deleteAllRead();
      mantineNotifications.show({
        title: 'Notifications supprimées',
        message: 'Toutes les notifications lues ont été supprimées',
        color: 'blue',
      });
    } catch (error) {
      mantineNotifications.show({
        title: 'Erreur',
        message: 'Impossible de supprimer les notifications',
        color: 'red',
      });
    }
  };

  return (
    <Popover
      width={400}
      position="bottom-end"
      shadow="md"
      opened={opened}
      onChange={setOpened}
    >
      <Popover.Target>
        <ActionIcon
          variant="subtle"
          size="lg"
          onClick={() => setOpened((o) => !o)}
          aria-label="Notifications"
        >
          <Indicator
            inline
            label={unreadCount}
            size={16}
            disabled={unreadCount === 0}
            color="red"
            processing={unreadCount > 0}
          >
            <IconBell size={22} />
          </Indicator>
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown p={0}>
        <Stack gap={0}>
          {/* Header */}
          <Box p="md" pb="xs">
            <Group justify="space-between" align="center">
              <Group gap="xs">
                <Text fw={600} size="md">
                  Notifications
                </Text>
                {unreadCount > 0 && (
                  <Badge size="sm" variant="filled" color="red">
                    {unreadCount}
                  </Badge>
                )}
              </Group>

              {unreadCount > 0 && (
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  title="Tout marquer comme lu"
                >
                  <IconCheck size={16} />
                </ActionIcon>
              )}
            </Group>
          </Box>

          <Divider />

          {/* Content */}
          {loading ? (
            <Center p="xl">
              <Loader size="md" />
            </Center>
          ) : notifications.length === 0 ? (
            <Box p="xl" ta="center">
              <IconBellOff size={48} stroke={1} color="var(--mantine-color-dimmed)" />
              <Text size="sm" c="dimmed" mt="md">
                Aucune notification
              </Text>
            </Box>
          ) : (
            <>
              <ScrollArea style={{ height: '400px' }}>
                <Stack gap={0}>
                  {notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  ))}
                </Stack>
              </ScrollArea>

              {/* Footer Actions */}
              <Box p="md" pt="xs">
                <Group justify="space-between">
                  <Button
                    variant="subtle"
                    size="xs"
                    onClick={handleDeleteAllRead}
                    leftSection={<IconTrash size={14} />}
                  >
                    Supprimer les lues
                  </Button>
                </Group>
              </Box>
            </>
          )}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
