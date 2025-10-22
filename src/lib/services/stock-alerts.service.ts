import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { notifyBackInStock } from './notifications.service';

// ========== TYPES ==========

export interface StockAlert {
  id?: string;
  userId: string;
  productId: string;
  productName: string;
  userEmail?: string;
  createdAt: Timestamp;
  notified: boolean;
  notifiedAt?: Timestamp;
}

// ========== CRUD STOCK ALERTS ==========

/**
 * S'abonner aux alertes pour un produit
 */
export async function subscribeToStockAlert(
  userId: string,
  productId: string,
  productName: string,
  userEmail?: string
): Promise<void> {
  if (!userId || !productId) {
    throw new Error('User ID and Product ID are required');
  }

  // Vérifier si l'utilisateur n'est pas déjà abonné
  const exists = await isSubscribedToStockAlert(userId, productId);
  if (exists) {
    throw new Error('Already subscribed to stock alerts for this product');
  }

  const alertRef = doc(db, `stockAlerts/${productId}/subscribers/${userId}`);

  const alert: StockAlert = {
    id: userId,
    userId,
    productId,
    productName,
    userEmail,
    createdAt: Timestamp.now(),
    notified: false,
  };

  await setDoc(alertRef, alert);
}

/**
 * Se désabonner des alertes pour un produit
 */
export async function unsubscribeFromStockAlert(
  userId: string,
  productId: string
): Promise<void> {
  if (!userId || !productId) {
    throw new Error('User ID and Product ID are required');
  }

  const alertRef = doc(db, `stockAlerts/${productId}/subscribers/${userId}`);
  await deleteDoc(alertRef);
}

/**
 * Vérifier si un utilisateur est abonné aux alertes d'un produit
 */
export async function isSubscribedToStockAlert(
  userId: string,
  productId: string
): Promise<boolean> {
  if (!userId || !productId) {
    return false;
  }

  const alertRef = doc(db, `stockAlerts/${productId}/subscribers/${userId}`);
  const alertSnap = await getDoc(alertRef);

  return alertSnap.exists();
}

/**
 * Obtenir toutes les alertes actives d'un utilisateur
 */
export async function getUserStockAlerts(userId: string): Promise<StockAlert[]> {
  if (!userId) {
    return [];
  }

  // Parcourir tous les produits pour trouver les alertes de l'utilisateur
  // Note: Pour une meilleure performance, on pourrait créer une collection séparée
  const productsRef = collection(db, 'products');
  const productsSnapshot = await getDocs(productsRef);

  const alerts: StockAlert[] = [];

  for (const productDoc of productsSnapshot.docs) {
    const alertRef = doc(db, `stockAlerts/${productDoc.id}/subscribers/${userId}`);
    const alertSnap = await getDoc(alertRef);

    if (alertSnap.exists()) {
      alerts.push({
        id: alertSnap.id,
        ...alertSnap.data(),
      } as StockAlert);
    }
  }

  return alerts;
}

/**
 * Obtenir tous les abonnés aux alertes d'un produit
 */
export async function getProductStockAlertSubscribers(
  productId: string
): Promise<StockAlert[]> {
  if (!productId) {
    return [];
  }

  const subscribersRef = collection(db, `stockAlerts/${productId}/subscribers`);
  const snapshot = await getDocs(subscribersRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as StockAlert[];
}

/**
 * Notifier tous les abonnés qu'un produit est de retour en stock
 */
export async function notifyProductBackInStock(
  productId: string,
  productName: string
): Promise<number> {
  const subscribers = await getProductStockAlertSubscribers(productId);

  // Filtrer ceux qui n'ont pas encore été notifiés
  const toNotify = subscribers.filter((sub) => !sub.notified);

  if (toNotify.length === 0) {
    return 0;
  }

  // Créer les notifications
  const notifyPromises = toNotify.map(async (subscriber) => {
    try {
      // Créer une notification in-app
      await notifyBackInStock(subscriber.userId, productId, productName);

      // Marquer comme notifié
      const alertRef = doc(db, `stockAlerts/${productId}/subscribers/${subscriber.userId}`);
      await setDoc(
        alertRef,
        {
          notified: true,
          notifiedAt: Timestamp.now(),
        },
        { merge: true }
      );

      // TODO: Envoyer un email si userEmail est présent
      // await sendBackInStockEmail(subscriber.userEmail, productName, productId);
    } catch (error) {
      console.error(`Failed to notify user ${subscriber.userId}:`, error);
    }
  });

  await Promise.all(notifyPromises);

  return toNotify.length;
}

/**
 * Toggle l'abonnement aux alertes (s'abonner ou se désabonner)
 */
export async function toggleStockAlert(
  userId: string,
  productId: string,
  productName: string,
  userEmail?: string
): Promise<boolean> {
  const isSubscribed = await isSubscribedToStockAlert(userId, productId);

  if (isSubscribed) {
    await unsubscribeFromStockAlert(userId, productId);
    return false; // Désabonné
  } else {
    await subscribeToStockAlert(userId, productId, productName, userEmail);
    return true; // Abonné
  }
}

/**
 * Obtenir le nombre d'abonnés pour un produit
 */
export async function getStockAlertSubscribersCount(productId: string): Promise<number> {
  const subscribers = await getProductStockAlertSubscribers(productId);
  return subscribers.length;
}

/**
 * Nettoyer les alertes pour les produits qui sont de retour en stock depuis longtemps
 */
export async function cleanupOldStockAlerts(productId: string): Promise<number> {
  const subscribers = await getProductStockAlertSubscribers(productId);

  // Supprimer les alertes notifiées depuis plus de 7 jours
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const toDelete = subscribers.filter((sub) => {
    if (!sub.notified || !sub.notifiedAt) return false;
    const notifiedDate = sub.notifiedAt.toDate();
    return notifiedDate < sevenDaysAgo;
  });

  const deletePromises = toDelete.map((sub) =>
    unsubscribeFromStockAlert(sub.userId, productId)
  );

  await Promise.all(deletePromises);

  return toDelete.length;
}

/**
 * Réinitialiser le statut "notified" pour tous les abonnés (quand le produit redevient en rupture)
 */
export async function resetNotificationStatus(productId: string): Promise<number> {
  const subscribers = await getProductStockAlertSubscribers(productId);

  const resetPromises = subscribers.map(async (subscriber) => {
    const alertRef = doc(db, `stockAlerts/${productId}/subscribers/${subscriber.userId}`);
    await setDoc(
      alertRef,
      {
        notified: false,
        notifiedAt: null,
      },
      { merge: true }
    );
  });

  await Promise.all(resetPromises);

  return subscribers.length;
}
