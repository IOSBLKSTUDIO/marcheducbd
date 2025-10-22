import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';

// ========== TYPES ==========

export type NotificationType =
  | 'order'
  | 'stock'
  | 'promotion'
  | 'loyalty'
  | 'review'
  | 'system'
  | 'shipping';

export interface Notification {
  id?: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link?: string; // Lien optionnel vers une page
  icon?: string; // Emoji ou icon name
  metadata?: Record<string, any>; // Données additionnelles
  createdAt: Timestamp;
  readAt?: Timestamp;
}

export interface NotificationPreferences {
  userId: string;
  email: {
    orders: boolean;
    stock: boolean;
    promotions: boolean;
    loyalty: boolean;
    reviews: boolean;
  };
  push: {
    orders: boolean;
    stock: boolean;
    promotions: boolean;
    loyalty: boolean;
    reviews: boolean;
  };
}

// ========== CRUD NOTIFICATIONS ==========

/**
 * Créer une notification pour un utilisateur
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string,
  metadata?: Record<string, any>
): Promise<string> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const notificationRef = doc(collection(db, `users/${userId}/notifications`));
  const notificationId = notificationRef.id;

  const notification: Notification = {
    id: notificationId,
    userId,
    type,
    title,
    message,
    read: false,
    link,
    icon: getIconForType(type),
    metadata,
    createdAt: Timestamp.now(),
  };

  await setDoc(notificationRef, notification);

  return notificationId;
}

/**
 * Obtenir toutes les notifications d'un utilisateur
 */
export async function getUserNotifications(
  userId: string,
  limitCount: number = 50,
  unreadOnly: boolean = false
): Promise<Notification[]> {
  if (!userId) {
    return [];
  }

  const notificationsRef = collection(db, `users/${userId}/notifications`);

  let q = query(notificationsRef, orderBy('createdAt', 'desc'), limit(limitCount));

  if (unreadOnly) {
    q = query(
      notificationsRef,
      where('read', '==', false),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Notification[];
}

/**
 * Marquer une notification comme lue
 */
export async function markNotificationAsRead(
  userId: string,
  notificationId: string
): Promise<void> {
  if (!userId || !notificationId) {
    throw new Error('User ID and notification ID are required');
  }

  const notificationRef = doc(db, `users/${userId}/notifications/${notificationId}`);
  await updateDoc(notificationRef, {
    read: true,
    readAt: Timestamp.now(),
  });
}

/**
 * Marquer toutes les notifications comme lues
 */
export async function markAllNotificationsAsRead(userId: string): Promise<number> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const notificationsRef = collection(db, `users/${userId}/notifications`);
  const q = query(notificationsRef, where('read', '==', false));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return 0;
  }

  const batch = writeBatch(db);
  const readAt = Timestamp.now();

  snapshot.docs.forEach((doc) => {
    batch.update(doc.ref, {
      read: true,
      readAt,
    });
  });

  await batch.commit();
  return snapshot.size;
}

/**
 * Supprimer une notification
 */
export async function deleteNotification(
  userId: string,
  notificationId: string
): Promise<void> {
  if (!userId || !notificationId) {
    throw new Error('User ID and notification ID are required');
  }

  const notificationRef = doc(db, `users/${userId}/notifications/${notificationId}`);
  await deleteDoc(notificationRef);
}

/**
 * Supprimer toutes les notifications lues
 */
export async function deleteReadNotifications(userId: string): Promise<number> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const notificationsRef = collection(db, `users/${userId}/notifications`);
  const q = query(notificationsRef, where('read', '==', true));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return 0;
  }

  const batch = writeBatch(db);

  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  return snapshot.size;
}

/**
 * Obtenir le nombre de notifications non lues
 */
export async function getUnreadNotificationsCount(userId: string): Promise<number> {
  if (!userId) {
    return 0;
  }

  const notificationsRef = collection(db, `users/${userId}/notifications`);
  const q = query(notificationsRef, where('read', '==', false));
  const snapshot = await getDocs(q);

  return snapshot.size;
}

// ========== NOTIFICATIONS SPÉCIFIQUES ==========

/**
 * Créer une notification de commande
 */
export async function notifyOrderStatus(
  userId: string,
  orderId: string,
  status: string,
  customMessage?: string
): Promise<string> {
  const statusMessages: Record<string, { title: string; message: string }> = {
    confirmed: {
      title: 'Commande confirmée',
      message: customMessage || 'Votre commande a été confirmée et est en cours de préparation.',
    },
    shipped: {
      title: 'Commande expédiée',
      message:
        customMessage || 'Votre commande a été expédiée ! Vous devriez la recevoir sous 48-72h.',
    },
    delivered: {
      title: 'Commande livrée',
      message: customMessage || 'Votre commande a été livrée. Merci pour votre achat !',
    },
    cancelled: {
      title: 'Commande annulée',
      message:
        customMessage ||
        'Votre commande a été annulée. Si vous avez des questions, contactez-nous.',
    },
  };

  const { title, message } = statusMessages[status] || {
    title: 'Mise à jour de commande',
    message: customMessage || 'Le statut de votre commande a été mis à jour.',
  };

  return createNotification(userId, 'order', title, message, `/commandes/${orderId}`, {
    orderId,
    status,
  });
}

/**
 * Créer une notification de retour en stock
 */
export async function notifyBackInStock(
  userId: string,
  productId: string,
  productName: string
): Promise<string> {
  return createNotification(
    userId,
    'stock',
    'Produit de retour en stock !',
    `"${productName}" est de nouveau disponible. Commandez-le avant qu'il ne soit à nouveau en rupture !`,
    `/produits/${productId}`,
    { productId, productName }
  );
}

/**
 * Créer une notification de promotion
 */
export async function notifyPromotion(
  userId: string,
  title: string,
  message: string,
  link?: string
): Promise<string> {
  return createNotification(userId, 'promotion', title, message, link);
}

/**
 * Créer une notification de fidélité
 */
export async function notifyLoyaltyPoints(
  userId: string,
  points: number,
  reason: string
): Promise<string> {
  return createNotification(
    userId,
    'loyalty',
    'Points de fidélité',
    `Vous avez gagné ${points} points ! ${reason}`,
    '/fidelite',
    { points, reason }
  );
}

/**
 * Créer une notification de niveau de fidélité
 */
export async function notifyLoyaltyTierUp(
  userId: string,
  newTier: string,
  tierName: string
): Promise<string> {
  return createNotification(
    userId,
    'loyalty',
    `Nouveau niveau : ${tierName} !`,
    `Félicitations ! Vous avez atteint le niveau ${tierName} et débloquez de nouveaux avantages.`,
    '/fidelite',
    { tier: newTier, tierName }
  );
}

/**
 * Créer une notification d'avis demandé
 */
export async function notifyReviewRequest(
  userId: string,
  orderId: string,
  productId: string,
  productName: string
): Promise<string> {
  return createNotification(
    userId,
    'review',
    'Donnez votre avis',
    `Vous avez récemment acheté "${productName}". Partagez votre expérience !`,
    `/produits/${productId}#reviews`,
    { orderId, productId, productName }
  );
}

/**
 * Créer une notification de shipping
 */
export async function notifyShippingUpdate(
  userId: string,
  orderId: string,
  trackingNumber: string,
  carrier: string
): Promise<string> {
  return createNotification(
    userId,
    'shipping',
    'Informations de livraison',
    `Votre colis est en route ! Numéro de suivi : ${trackingNumber} (${carrier})`,
    `/commandes/${orderId}`,
    { orderId, trackingNumber, carrier }
  );
}

// ========== PRÉFÉRENCES ==========

/**
 * Obtenir les préférences de notifications d'un utilisateur
 */
export async function getNotificationPreferences(
  userId: string
): Promise<NotificationPreferences | null> {
  if (!userId) {
    return null;
  }

  const prefsRef = doc(db, `users/${userId}/settings/notifications`);
  const prefsSnap = await getDoc(prefsRef);

  if (!prefsSnap.exists()) {
    return getDefaultPreferences(userId);
  }

  return prefsSnap.data() as NotificationPreferences;
}

/**
 * Mettre à jour les préférences de notifications
 */
export async function updateNotificationPreferences(
  userId: string,
  preferences: Partial<NotificationPreferences>
): Promise<void> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const prefsRef = doc(db, `users/${userId}/settings/notifications`);
  await setDoc(prefsRef, { userId, ...preferences }, { merge: true });
}

/**
 * Obtenir les préférences par défaut
 */
function getDefaultPreferences(userId: string): NotificationPreferences {
  return {
    userId,
    email: {
      orders: true,
      stock: true,
      promotions: true,
      loyalty: true,
      reviews: true,
    },
    push: {
      orders: true,
      stock: true,
      promotions: false,
      loyalty: true,
      reviews: false,
    },
  };
}

// ========== UTILITAIRES ==========

/**
 * Obtenir l'icône pour un type de notification
 */
function getIconForType(type: NotificationType): string {
  const icons: Record<NotificationType, string> = {
    order: '📦',
    stock: '🔔',
    promotion: '🎉',
    loyalty: '⭐',
    review: '💬',
    system: 'ℹ️',
    shipping: '🚚',
  };

  return icons[type];
}

/**
 * Nettoyer les anciennes notifications (> 30 jours)
 */
export async function cleanupOldNotifications(userId: string): Promise<number> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const notificationsRef = collection(db, `users/${userId}/notifications`);
  const q = query(
    notificationsRef,
    where('read', '==', true),
    where('createdAt', '<', Timestamp.fromDate(thirtyDaysAgo))
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return 0;
  }

  const batch = writeBatch(db);

  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  return snapshot.size;
}
