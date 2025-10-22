'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

/**
 * Hook pour récupérer le nombre de tickets non lus par l'admin EN TEMPS RÉEL
 */
export function useUnreadAdminTickets() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier que Firebase est initialisé
    if (!db) {
      console.error('Firebase Firestore is not initialized');
      setLoading(false);
      return;
    }

    try {
      // Listener temps réel sur les tickets non lus par l'admin
      const ticketsRef = collection(db, 'supportTickets');
      const q = query(
        ticketsRef,
        where('unreadByAdmin', '==', true)
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          setUnreadCount(snapshot.size);
          setLoading(false);
        },
        (error) => {
          console.error('Error listening to unread admin tickets:', error);
          setUnreadCount(0);
          setLoading(false);
        }
      );

      return () => {
        if (unsubscribe) {
          unsubscribe();
        }
      };
    } catch (error) {
      console.error('Error setting up unread tickets listener:', error);
      setUnreadCount(0);
      setLoading(false);
      return;
    }
  }, []);

  return { unreadCount, loading };
}
