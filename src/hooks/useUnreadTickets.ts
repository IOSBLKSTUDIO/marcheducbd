'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';

/**
 * Hook pour récupérer le nombre de tickets avec réponse admin non lue EN TEMPS RÉEL
 */
export function useUnreadTickets() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    // Listener temps réel sur les tickets de l'utilisateur avec réponse non lue
    const ticketsRef = collection(db, 'supportTickets');
    const q = query(
      ticketsRef,
      where('userId', '==', user.uid),
      where('unreadByUser', '==', true)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setUnreadCount(snapshot.size);
        setLoading(false);
      },
      (error) => {
        console.error('Error listening to unread tickets:', error);
        setUnreadCount(0);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  return { unreadCount, loading };
}
