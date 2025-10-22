'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/AuthContext';
import {
  getUserNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteReadNotifications,
  type Notification,
} from '@/lib/services/notifications.service';

export function useNotifications(autoRefresh: boolean = false, refreshInterval: number = 30000) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [notificationsData, count] = await Promise.all([
        getUserNotifications(user.uid),
        getUnreadNotificationsCount(user.uid),
      ]);

      setNotifications(notificationsData);
      setUnreadCount(count);
    } catch (err) {
      setError(err as Error);
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh || !user) {
      return;
    }

    const intervalId = setInterval(() => {
      loadNotifications();
    }, refreshInterval);

    return () => clearInterval(intervalId);
  }, [autoRefresh, refreshInterval, loadNotifications, user]);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (!user) return;

      try {
        await markNotificationAsRead(user.uid, notificationId);
        await loadNotifications();
      } catch (err) {
        console.error('Error marking notification as read:', err);
        throw err;
      }
    },
    [user, loadNotifications]
  );

  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    try {
      await markAllNotificationsAsRead(user.uid);
      await loadNotifications();
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw err;
    }
  }, [user, loadNotifications]);

  const deleteOne = useCallback(
    async (notificationId: string) => {
      if (!user) return;

      try {
        await deleteNotification(user.uid, notificationId);
        await loadNotifications();
      } catch (err) {
        console.error('Error deleting notification:', err);
        throw err;
      }
    },
    [user, loadNotifications]
  );

  const deleteAllRead = useCallback(async () => {
    if (!user) return;

    try {
      await deleteReadNotifications(user.uid);
      await loadNotifications();
    } catch (err) {
      console.error('Error deleting read notifications:', err);
      throw err;
    }
  }, [user, loadNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteOne,
    deleteAllRead,
    refresh: loadNotifications,
  };
}

/**
 * Hook simplifié pour obtenir uniquement le count non lu (pour badge)
 */
export function useUnreadCount() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCount = async () => {
      if (!user) {
        setUnreadCount(0);
        setLoading(false);
        return;
      }

      try {
        const count = await getUnreadNotificationsCount(user.uid);
        setUnreadCount(count);
      } catch (error) {
        console.error('Error loading unread count:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCount();

    // Rafraîchir le count toutes les 30 secondes
    const intervalId = setInterval(loadCount, 30000);

    return () => clearInterval(intervalId);
  }, [user]);

  return { unreadCount, loading };
}
