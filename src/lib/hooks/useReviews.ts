'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getProductReviews,
  getUserReviews,
  getUserReviewForProduct,
  getProductRatingStats,
  addReview as addReviewService,
  updateReview as updateReviewService,
  deleteReview as deleteReviewService,
  markReviewAsHelpful as markReviewAsHelpfulService,
  reportReview as reportReviewService,
  hasUserOrderedProduct,
  type Review,
  type ProductRatingStats,
} from '@/lib/services/reviews.service';
import { useAuth } from '@/lib/AuthContext';

/**
 * Hook pour gérer les avis d'un produit spécifique
 */
export function useProductReviews(
  productId: string,
  sortBy: 'recent' | 'rating' | 'helpful' = 'recent',
  limitCount?: number
) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ProductRatingStats | null>(null);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadReviews = useCallback(async () => {
    if (!productId) {
      setReviews([]);
      setStats(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Charger les avis
      const reviewsData = await getProductReviews(productId, sortBy, limitCount);
      setReviews(reviewsData);

      // Charger les stats
      const statsData = await getProductRatingStats(productId);
      setStats(statsData);

      // Charger l'avis de l'utilisateur si connecté
      if (user) {
        const userReviewData = await getUserReviewForProduct(user.uid, productId);
        setUserReview(userReviewData);
      }
    } catch (err) {
      setError(err as Error);
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  }, [productId, sortBy, limitCount, user]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const addReview = useCallback(
    async (rating: number, title: string, comment: string) => {
      if (!user) {
        throw new Error('You must be logged in to add a review');
      }

      try {
        const userName = user.displayName || user.email || 'Utilisateur';
        await addReviewService(user.uid, productId, userName, rating, title, comment);
        await loadReviews();
      } catch (err) {
        console.error('Error adding review:', err);
        throw err;
      }
    },
    [user, productId, loadReviews]
  );

  const updateReview = useCallback(
    async (reviewId: string, rating: number, title: string, comment: string) => {
      if (!user) {
        throw new Error('You must be logged in to update a review');
      }

      try {
        await updateReviewService(reviewId, productId, user.uid, rating, title, comment);
        await loadReviews();
      } catch (err) {
        console.error('Error updating review:', err);
        throw err;
      }
    },
    [user, productId, loadReviews]
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      if (!user) {
        throw new Error('You must be logged in to delete a review');
      }

      try {
        await deleteReviewService(reviewId, productId, user.uid);
        await loadReviews();
      } catch (err) {
        console.error('Error deleting review:', err);
        throw err;
      }
    },
    [user, productId, loadReviews]
  );

  const markAsHelpful = useCallback(
    async (reviewId: string) => {
      if (!user) {
        throw new Error('You must be logged in to mark a review as helpful');
      }

      try {
        await markReviewAsHelpfulService(reviewId, productId, user.uid);
        await loadReviews();
      } catch (err) {
        console.error('Error marking review as helpful:', err);
        throw err;
      }
    },
    [user, productId, loadReviews]
  );

  const report = useCallback(
    async (reviewId: string, reason: string) => {
      if (!user) {
        throw new Error('You must be logged in to report a review');
      }

      try {
        await reportReviewService(reviewId, productId, user.uid, reason);
        await loadReviews();
      } catch (err) {
        console.error('Error reporting review:', err);
        throw err;
      }
    },
    [user, productId, loadReviews]
  );

  return {
    reviews,
    stats,
    userReview,
    loading,
    error,
    reviewCount: reviews.length,
    averageRating: stats?.averageRating || 0,
    hasUserReviewed: !!userReview,
    addReview,
    updateReview,
    deleteReview,
    markAsHelpful,
    report,
    refresh: loadReviews,
  };
}

/**
 * Hook pour obtenir tous les avis d'un utilisateur
 */
export function useUserReviews() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadReviews = useCallback(async () => {
    if (!user) {
      setReviews([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const reviewsData = await getUserReviews(user.uid);
      setReviews(reviewsData);
    } catch (err) {
      setError(err as Error);
      console.error('Error loading user reviews:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  return {
    reviews,
    loading,
    error,
    reviewCount: reviews.length,
    refresh: loadReviews,
  };
}

/**
 * Hook pour vérifier si un utilisateur peut laisser un avis
 */
export function useCanReview(productId: string) {
  const { user } = useAuth();
  const [canReview, setCanReview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState<string>('');

  useEffect(() => {
    const checkCanReview = async () => {
      if (!user) {
        setCanReview(false);
        setReason('Vous devez être connecté pour laisser un avis');
        setLoading(false);
        return;
      }

      if (!productId) {
        setCanReview(false);
        setReason('Produit invalide');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Vérifier si l'utilisateur a déjà laissé un avis
        const existingReview = await getUserReviewForProduct(user.uid, productId);
        if (existingReview) {
          setCanReview(false);
          setReason('Vous avez déjà laissé un avis pour ce produit');
          return;
        }

        // Vérifier si l'utilisateur a acheté le produit
        const hasOrdered = await hasUserOrderedProduct(user.uid, productId);
        if (!hasOrdered) {
          setCanReview(false);
          setReason('Vous devez avoir acheté ce produit pour laisser un avis');
          return;
        }

        // L'utilisateur peut laisser un avis
        setCanReview(true);
        setReason('');
      } catch (err) {
        console.error('Error checking can review:', err);
        setCanReview(false);
        setReason('Erreur lors de la vérification');
      } finally {
        setLoading(false);
      }
    };

    checkCanReview();
  }, [user, productId]);

  return { canReview, loading, reason };
}
