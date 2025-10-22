import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Order, OrderStatus, CartItem, OrderStatusHistoryEntry } from '@/types';

const COLLECTION_NAME = 'orders';

// Convertir les données Firestore en Order
const convertToOrder = (id: string, data: any): Order => {
  return {
    id,
    userId: data.userId,
    items: data.items,
    total: data.total,
    status: data.status as OrderStatus,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    shippingAddress: data.shippingAddress,
    deliveryMethod: data.deliveryMethod,
    trackingNumber: data.trackingNumber,
    trackingUrl: data.trackingUrl,
    statusHistory: data.statusHistory?.map((entry: any) => ({
      status: entry.status,
      timestamp: entry.timestamp?.toDate() || new Date(),
      note: entry.note,
    })),
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
};

// Récupérer toutes les commandes
export const getAllOrders = async (): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, COLLECTION_NAME);
    const q = query(ordersRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToOrder(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw error;
  }
};

// Récupérer une commande par ID
export const getOrderById = async (id: string): Promise<Order | null> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(orderRef);

    if (!snapshot.exists()) {
      return null;
    }

    return convertToOrder(snapshot.id, snapshot.data());
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
};

// Récupérer les commandes d'un utilisateur par userId
export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, COLLECTION_NAME);
    const q = query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToOrder(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

// Récupérer les commandes par email client
export const getOrdersByCustomerEmail = async (
  email: string
): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, COLLECTION_NAME);
    const q = query(
      ordersRef,
      where('customerEmail', '==', email),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToOrder(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    throw error;
  }
};

// Récupérer les commandes par statut
export const getOrdersByStatus = async (
  status: OrderStatus
): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, COLLECTION_NAME);
    const q = query(
      ordersRef,
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToOrder(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching orders by status:', error);
    throw error;
  }
};

// Créer une nouvelle commande
export const createOrder = async (
  orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const ordersRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(ordersRef, {
      ...orderData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// Mettre à jour le statut d'une commande
export const updateOrderStatus = async (
  id: string,
  status: OrderStatus
): Promise<void> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(orderRef, {
      status,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

// Mettre à jour une commande
export const updateOrder = async (
  id: string,
  updates: Partial<Omit<Order, 'id' | 'createdAt'>>
): Promise<void> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(orderRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating order:', error);
    throw error;
  }
};

// Calculer les statistiques des commandes
export const getOrdersStats = async () => {
  try {
    const orders = await getAllOrders();

    const stats = {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      processing: orders.filter((o) => o.status === 'processing').length,
      shipped: orders.filter((o) => o.status === 'shipped').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    };

    return stats;
  } catch (error) {
    console.error('Error calculating orders stats:', error);
    throw error;
  }
};

// Mettre à jour le numéro de suivi
export const updateOrderTracking = async (
  orderId: string,
  trackingNumber: string,
  trackingUrl?: string
): Promise<void> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, orderId);
    await updateDoc(orderRef, {
      trackingNumber,
      trackingUrl: trackingUrl || null,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating order tracking:', error);
    throw error;
  }
};

// Mettre à jour le statut avec historique
export const updateOrderStatusWithHistory = async (
  orderId: string,
  newStatus: OrderStatus,
  note?: string
): Promise<void> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, orderId);

    const historyEntry = {
      status: newStatus,
      timestamp: Timestamp.now(),
      note: note || null,
    };

    await updateDoc(orderRef, {
      status: newStatus,
      statusHistory: arrayUnion(historyEntry),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating order status with history:', error);
    throw error;
  }
};

// Annuler une commande
export const cancelOrder = async (orderId: string, reason?: string): Promise<void> => {
  try {
    const orderRef = doc(db, COLLECTION_NAME, orderId);
    const orderSnap = await getDoc(orderRef);

    if (!orderSnap.exists()) {
      throw new Error('Order not found');
    }

    const order = orderSnap.data();

    // Vérifier que la commande peut être annulée (pas déjà expédiée ou livrée)
    if (order.status === 'shipped' || order.status === 'delivered') {
      throw new Error('Cannot cancel an order that has been shipped or delivered');
    }

    const historyEntry = {
      status: 'cancelled' as OrderStatus,
      timestamp: Timestamp.now(),
      note: reason || 'Commande annulée',
    };

    await updateDoc(orderRef, {
      status: 'cancelled',
      statusHistory: arrayUnion(historyEntry),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error;
  }
};
