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
} from 'firebase/firestore';
import { db } from '../firebase';
import type { SupportTicket } from '@/types';

const COLLECTION_NAME = 'supportTickets';

// Convertir les données Firestore en SupportTicket
const convertToTicket = (id: string, data: any): SupportTicket => {
  return {
    id,
    userId: data.userId,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    orderId: data.orderId,
    category: data.category,
    subject: data.subject,
    message: data.message,
    status: data.status,
    priority: data.priority,
    chatbotPath: data.chatbotPath,
    adminResponse: data.adminResponse,
    adminNotes: data.adminNotes,
    awaitingUserResponse: data.awaitingUserResponse ?? false,
    messages: data.messages?.map((msg: any) => ({
      id: msg.id,
      from: msg.from,
      content: msg.content,
      attachments: msg.attachments,
      createdAt: msg.createdAt?.toDate() || new Date(),
    })) || [],
    unreadByUser: data.unreadByUser ?? false,
    unreadByAdmin: data.unreadByAdmin ?? false,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
    resolvedAt: data.resolvedAt?.toDate(),
  };
};

/**
 * Créer un nouveau ticket de support
 */
export const createSupportTicket = async (
  ticketData: Omit<SupportTicket, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const ticketsRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(ticketsRef, {
      ...ticketData,
      unreadByAdmin: true, // Nouveau ticket non lu par l'admin
      unreadByUser: false, // Pas encore de réponse admin
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating support ticket:', error);
    throw error;
  }
};

/**
 * Récupérer tous les tickets
 */
export const getAllTickets = async (): Promise<SupportTicket[]> => {
  try {
    const ticketsRef = collection(db, COLLECTION_NAME);
    const q = query(ticketsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToTicket(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching tickets:', error);
    throw error;
  }
};

/**
 * Récupérer un ticket par ID
 */
export const getTicketById = async (id: string): Promise<SupportTicket | null> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(ticketRef);

    if (!snapshot.exists()) {
      return null;
    }

    return convertToTicket(snapshot.id, snapshot.data());
  } catch (error) {
    console.error('Error fetching ticket:', error);
    throw error;
  }
};

/**
 * Récupérer les tickets d'un utilisateur
 */
export const getTicketsByUserId = async (userId: string): Promise<SupportTicket[]> => {
  try {
    const ticketsRef = collection(db, COLLECTION_NAME);
    const q = query(
      ticketsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToTicket(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching user tickets:', error);
    throw error;
  }
};

/**
 * Mettre à jour un ticket
 */
export const updateTicket = async (
  id: string,
  updates: Partial<Omit<SupportTicket, 'id' | 'createdAt'>>
): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(ticketRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
};

/**
 * Changer le statut d'un ticket
 */
export const updateTicketStatus = async (
  id: string,
  status: SupportTicket['status'],
  adminResponse?: string
): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, id);
    const updates: any = {
      status,
      updatedAt: Timestamp.now(),
      unreadByAdmin: false, // L'admin vient de traiter le ticket
    };

    if (adminResponse) {
      updates.adminResponse = adminResponse;
      updates.unreadByUser = true; // L'admin a répondu, l'utilisateur doit lire
    }

    if (status === 'resolved' || status === 'closed') {
      updates.resolvedAt = Timestamp.now();
    }

    await updateDoc(ticketRef, updates);
  } catch (error) {
    console.error('Error updating ticket status:', error);
    throw error;
  }
};

/**
 * Récupérer les statistiques des tickets
 */
export const getTicketsStats = async () => {
  try {
    const tickets = await getAllTickets();

    const stats = {
      total: tickets.length,
      new: tickets.filter((t) => t.status === 'new').length,
      inProgress: tickets.filter((t) => t.status === 'in_progress').length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
      closed: tickets.filter((t) => t.status === 'closed').length,
      byCategory: {
        order: tickets.filter((t) => t.category === 'order').length,
        delivery: tickets.filter((t) => t.category === 'delivery').length,
        product: tickets.filter((t) => t.category === 'product').length,
        payment: tickets.filter((t) => t.category === 'payment').length,
        account: tickets.filter((t) => t.category === 'account').length,
        other: tickets.filter((t) => t.category === 'other').length,
      },
    };

    return stats;
  } catch (error) {
    console.error('Error calculating tickets stats:', error);
    throw error;
  }
};

/**
 * Marquer un ticket comme lu par l'utilisateur
 */
export const markTicketAsReadByUser = async (ticketId: string): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, ticketId);
    await updateDoc(ticketRef, {
      unreadByUser: false,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marking ticket as read by user:', error);
    throw error;
  }
};

/**
 * Marquer un ticket comme lu par l'admin
 */
export const markTicketAsReadByAdmin = async (ticketId: string): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, ticketId);
    await updateDoc(ticketRef, {
      unreadByAdmin: false,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marking ticket as read by admin:', error);
    throw error;
  }
};

/**
 * Compter les tickets non lus pour un utilisateur
 */
export const getUnreadTicketsCountForUser = async (userId: string): Promise<number> => {
  try {
    const ticketsRef = collection(db, COLLECTION_NAME);
    const q = query(
      ticketsRef,
      where('userId', '==', userId),
      where('unreadByUser', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error counting unread tickets for user:', error);
    return 0;
  }
};

/**
 * Compter les tickets non lus pour l'admin (nouveaux tickets ou mises à jour)
 */
export const getUnreadTicketsCountForAdmin = async (): Promise<number> => {
  try {
    const ticketsRef = collection(db, COLLECTION_NAME);
    const q = query(
      ticketsRef,
      where('unreadByAdmin', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error counting unread tickets for admin:', error);
    return 0;
  }
};

/**
 * Ajouter un message à un ticket (utilisateur ou admin)
 */
export const addMessageToTicket = async (
  ticketId: string,
  content: string,
  from: 'user' | 'admin',
  attachments?: { name: string; url: string; type: string; size: number }[]
): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, ticketId);
    const ticketDoc = await getDoc(ticketRef);

    if (!ticketDoc.exists()) {
      throw new Error('Ticket not found');
    }

    const existingMessages = ticketDoc.data().messages || [];

    const newMessage = {
      id: `msg_${Date.now()}`,
      from,
      content,
      attachments: attachments || [],
      createdAt: Timestamp.now(),
    };

    const updates: any = {
      messages: [...existingMessages, newMessage],
      updatedAt: Timestamp.now(),
    };

    // Si c'est l'admin qui répond
    if (from === 'admin') {
      updates.unreadByUser = true;
      updates.unreadByAdmin = false;
      updates.awaitingUserResponse = false; // Plus en attente de réponse utilisateur par défaut
    }
    // Si c'est l'utilisateur qui répond
    else {
      updates.unreadByAdmin = true;
      updates.unreadByUser = false;
      updates.awaitingUserResponse = false; // L'utilisateur a répondu
    }

    await updateDoc(ticketRef, updates);
  } catch (error) {
    console.error('Error adding message to ticket:', error);
    throw error;
  }
};

/**
 * Marquer un ticket comme "en attente de réponse utilisateur"
 */
export const setAwaitingUserResponse = async (
  ticketId: string,
  awaiting: boolean
): Promise<void> => {
  try {
    const ticketRef = doc(db, COLLECTION_NAME, ticketId);
    await updateDoc(ticketRef, {
      awaitingUserResponse: awaiting,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error setting awaiting user response:', error);
    throw error;
  }
};
