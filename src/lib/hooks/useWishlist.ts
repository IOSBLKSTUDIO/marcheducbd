'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getWishlistWithProducts,
  addToWishlist as addToWishlistService,
  removeFromWishlist as removeFromWishlistService,
  toggleWishlist as toggleWishlistService,
  isInWishlist as isInWishlistService,
  clearWishlist as clearWishlistService,
  type WishlistItemWithProduct,
} from '@/lib/services/wishlist.service';
import { useAuth } from '@/lib/AuthContext';

export function useWishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getWishlistWithProducts(user.uid);
      setWishlist(data);
    } catch (err) {
      setError(err as Error);
      console.error('Error loading wishlist:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const addToWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        throw new Error('You must be logged in to add to wishlist');
      }

      try {
        await addToWishlistService(user.uid, productId);
        await loadWishlist();
      } catch (err) {
        console.error('Error adding to wishlist:', err);
        throw err;
      }
    },
    [user, loadWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        return;
      }

      try {
        await removeFromWishlistService(user.uid, productId);
        await loadWishlist();
      } catch (err) {
        console.error('Error removing from wishlist:', err);
        throw err;
      }
    },
    [user, loadWishlist]
  );

  const toggleWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!user) {
        throw new Error('You must be logged in to add to wishlist');
      }

      try {
        const added = await toggleWishlistService(user.uid, productId);
        await loadWishlist();
        return added;
      } catch (err) {
        console.error('Error toggling wishlist:', err);
        throw err;
      }
    },
    [user, loadWishlist]
  );

  const clearWishlist = useCallback(async () => {
    if (!user) {
      return;
    }

    try {
      await clearWishlistService(user.uid);
      await loadWishlist();
    } catch (err) {
      console.error('Error clearing wishlist:', err);
      throw err;
    }
  }, [user, loadWishlist]);

  const isInWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!user) {
        return false;
      }

      try {
        return await isInWishlistService(user.uid, productId);
      } catch (err) {
        console.error('Error checking wishlist:', err);
        return false;
      }
    },
    [user]
  );

  return {
    wishlist,
    loading,
    error,
    itemCount: wishlist.length,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    isInWishlist,
    refresh: loadWishlist,
  };
}

/**
 * Hook pour vérifier si un produit spécifique est dans la wishlist
 */
export function useIsInWishlist(productId: string) {
  const { user } = useAuth();
  const [isInList, setIsInList] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!user || !productId) {
        setIsInList(false);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const inList = await isInWishlistService(user.uid, productId);
        setIsInList(inList);
      } catch (err) {
        console.error('Error checking wishlist:', err);
        setIsInList(false);
      } finally {
        setLoading(false);
      }
    };

    checkWishlist();
  }, [user, productId]);

  return { isInWishlist: isInList, loading };
}
