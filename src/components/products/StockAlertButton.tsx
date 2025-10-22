'use client';

import { useState, useEffect } from 'react';
import { LoadingButton } from '@/components/LoadingButton';
import { IconBell, IconBellOff, IconBellRinging } from '@tabler/icons-react';
import { useAuth } from '@/lib/AuthContext';
import { notifications } from '@mantine/notifications';
import {
  toggleStockAlert,
  isSubscribedToStockAlert,
} from '@/lib/services/stock-alerts.service';

interface StockAlertButtonProps {
  productId: string;
  productName: string;
  isOutOfStock: boolean;
  variant?: 'filled' | 'outline' | 'subtle';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function StockAlertButton({
  productId,
  productName,
  isOutOfStock,
  variant = 'outline',
  size = 'md',
  fullWidth = false,
}: StockAlertButtonProps) {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!user || !isOutOfStock) {
        setIsSubscribed(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const subscribed = await isSubscribedToStockAlert(user.uid, productId);
        setIsSubscribed(subscribed);
      } catch (error) {
        console.error('Error checking stock alert subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, [user, productId, isOutOfStock]);

  const handleToggle = async () => {
    if (!user) {
      notifications.show({
        title: 'Connexion requise',
        message: 'Vous devez être connecté pour activer les alertes de stock',
        color: 'orange',
      });
      return;
    }

    try {
      setToggling(true);

      const userEmail = user.email || undefined;
      const subscribed = await toggleStockAlert(user.uid, productId, productName, userEmail);

      setIsSubscribed(subscribed);

      notifications.show({
        title: subscribed ? 'Alerte activée' : 'Alerte désactivée',
        message: subscribed
          ? 'Vous serez notifié quand ce produit sera de retour en stock'
          : 'Vous ne recevrez plus d\'alertes pour ce produit',
        color: subscribed ? 'green' : 'blue',
        icon: subscribed ? <IconBellRinging size={18} /> : <IconBellOff size={18} />,
      });
    } catch (error: any) {
      notifications.show({
        title: 'Erreur',
        message: error.message || 'Impossible de modifier l\'alerte',
        color: 'red',
      });
    } finally {
      setToggling(false);
    }
  };

  // Ne pas afficher le bouton si le produit est en stock
  if (!isOutOfStock) {
    return null;
  }

  return (
    <LoadingButton
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      loading={loading || toggling}
      onClick={handleToggle}
      color={isSubscribed ? 'blue' : 'gray'}
      leftSection={
        isSubscribed ? <IconBellRinging size={16} /> : <IconBell size={16} />
      }
    >
      {isSubscribed ? 'Alerte activée' : 'Me prévenir quand disponible'}
    </LoadingButton>
  );
}
