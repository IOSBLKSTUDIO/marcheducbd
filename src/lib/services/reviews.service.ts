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
  orderBy,
  limit,
  Timestamp,
  updateDoc,
  increment,
  writeBatch,
} from 'firebase/firestore';
import { getProductById } from './products.service';
import { getOrder } from './orders.service';

export interface Review {
  id?: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  verified: boolean; // Achat vérifié
  helpful: number; // Nombre de "utile"
  reportCount: number; // Nombre de signalements
  status: 'pending' | 'approved' | 'rejected'; // Modération
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ProductRatingStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

// ========== CRUD REVIEWS ==========

/**
 * Ajouter un avis sur un produit
 */
export async function addReview(
  userId: string,
  productId: string,
  userName: string,
  rating: number,
  title: string,
  comment: string
): Promise<string> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  if (!title || title.trim().length === 0) {
    throw new Error('Title is required');
  }

  if (!comment || comment.trim().length < 10) {
    throw new Error('Comment must be at least 10 characters long');
  }

  // Vérifier que le produit existe
  const product = await getProductById(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  // Vérifier si l'utilisateur a déjà laissé un avis
  const existingReview = await getUserReviewForProduct(userId, productId);
  if (existingReview) {
    throw new Error('You have already reviewed this product');
  }

  // Vérifier si l'utilisateur a acheté ce produit (achat vérifié)
  const hasOrderedProduct = await hasUserOrderedProduct(userId, productId);

  const reviewRef = doc(collection(db, `products/${productId}/reviews`));
  const reviewId = reviewRef.id;

  const review: Review = {
    id: reviewId,
    productId,
    userId,
    userName,
    rating,
    title: title.trim(),
    comment: comment.trim(),
    verified: hasOrderedProduct,
    helpful: 0,
    reportCount: 0,
    status: 'approved', // Auto-approuvé par défaut (peut être changé en 'pending')
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(reviewRef, review);

  // Mettre à jour les stats du produit
  await updateProductRatingStats(productId);

  return reviewId;
}

/**
 * Modifier un avis existant
 */
export async function updateReview(
  reviewId: string,
  productId: string,
  userId: string,
  rating: number,
  title: string,
  comment: string
): Promise<void> {
  if (!reviewId || !productId || !userId) {
    throw new Error('Required parameters missing');
  }

  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  const reviewSnap = await getDoc(reviewRef);

  if (!reviewSnap.exists()) {
    throw new Error('Review not found');
  }

  const review = reviewSnap.data() as Review;

  // Vérifier que l'utilisateur est bien l'auteur
  if (review.userId !== userId) {
    throw new Error('You can only edit your own reviews');
  }

  await updateDoc(reviewRef, {
    rating,
    title: title.trim(),
    comment: comment.trim(),
    updatedAt: Timestamp.now(),
  });

  // Mettre à jour les stats du produit
  await updateProductRatingStats(productId);
}

/**
 * Supprimer un avis
 */
export async function deleteReview(
  reviewId: string,
  productId: string,
  userId: string
): Promise<void> {
  if (!reviewId || !productId || !userId) {
    throw new Error('Required parameters missing');
  }

  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  const reviewSnap = await getDoc(reviewRef);

  if (!reviewSnap.exists()) {
    throw new Error('Review not found');
  }

  const review = reviewSnap.data() as Review;

  // Vérifier que l'utilisateur est bien l'auteur
  if (review.userId !== userId) {
    throw new Error('You can only delete your own reviews');
  }

  await deleteDoc(reviewRef);

  // Mettre à jour les stats du produit
  await updateProductRatingStats(productId);
}

/**
 * Obtenir tous les avis d'un produit
 */
export async function getProductReviews(
  productId: string,
  sortBy: 'recent' | 'rating' | 'helpful' = 'recent',
  limitCount?: number
): Promise<Review[]> {
  if (!productId) {
    return [];
  }

  const reviewsRef = collection(db, `products/${productId}/reviews`);

  let q = query(
    reviewsRef,
    where('status', '==', 'approved')
  );

  // Tri
  if (sortBy === 'recent') {
    q = query(q, orderBy('createdAt', 'desc'));
  } else if (sortBy === 'rating') {
    q = query(q, orderBy('rating', 'desc'));
  } else if (sortBy === 'helpful') {
    q = query(q, orderBy('helpful', 'desc'));
  }

  // Limite
  if (limitCount) {
    q = query(q, limit(limitCount));
  }

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Review[];
}

/**
 * Obtenir les avis d'un utilisateur
 */
export async function getUserReviews(userId: string): Promise<Review[]> {
  if (!userId) {
    return [];
  }

  // Parcourir tous les produits pour trouver les avis de l'utilisateur
  // Note: Pour une meilleure performance, on pourrait créer une collection séparée `userReviews`
  const productsRef = collection(db, 'products');
  const productsSnapshot = await getDocs(productsRef);

  const reviews: Review[] = [];

  for (const productDoc of productsSnapshot.docs) {
    const reviewsRef = collection(db, `products/${productDoc.id}/reviews`);
    const q = query(reviewsRef, where('userId', '==', userId));
    const reviewsSnapshot = await getDocs(q);

    reviewsSnapshot.docs.forEach((doc) => {
      reviews.push({
        id: doc.id,
        ...doc.data(),
      } as Review);
    });
  }

  // Trier par date décroissante
  return reviews.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
}

/**
 * Obtenir l'avis d'un utilisateur pour un produit spécifique
 */
export async function getUserReviewForProduct(
  userId: string,
  productId: string
): Promise<Review | null> {
  if (!userId || !productId) {
    return null;
  }

  const reviewsRef = collection(db, `products/${productId}/reviews`);
  const q = query(reviewsRef, where('userId', '==', userId));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Review;
}

// ========== RATING STATS ==========

/**
 * Calculer et mettre à jour les stats de notation d'un produit
 */
export async function updateProductRatingStats(productId: string): Promise<void> {
  const reviews = await getProductReviews(productId);

  if (reviews.length === 0) {
    // Réinitialiser les stats
    const productRef = doc(db, `products/${productId}`);
    await updateDoc(productRef, {
      rating: 0,
      reviews: 0,
    });
    return;
  }

  // Calculer la note moyenne
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  // Calculer la distribution
  const distribution = {
    1: reviews.filter((r) => r.rating === 1).length,
    2: reviews.filter((r) => r.rating === 2).length,
    3: reviews.filter((r) => r.rating === 3).length,
    4: reviews.filter((r) => r.rating === 4).length,
    5: reviews.filter((r) => r.rating === 5).length,
  };

  // Mettre à jour le produit
  const productRef = doc(db, `products/${productId}`);
  await updateDoc(productRef, {
    rating: Math.round(averageRating * 10) / 10, // Arrondir à 1 décimale
    reviews: reviews.length,
  });

  // Sauvegarder les stats détaillées
  const statsRef = doc(db, `products/${productId}/stats/ratings`);
  await setDoc(statsRef, {
    averageRating,
    totalReviews: reviews.length,
    ratingDistribution: distribution,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Obtenir les stats de notation d'un produit
 */
export async function getProductRatingStats(
  productId: string
): Promise<ProductRatingStats | null> {
  if (!productId) {
    return null;
  }

  const statsRef = doc(db, `products/${productId}/stats/ratings`);
  const statsSnap = await getDoc(statsRef);

  if (!statsSnap.exists()) {
    return null;
  }

  return statsSnap.data() as ProductRatingStats;
}

// ========== ACTIONS UTILISATEUR ==========

/**
 * Marquer un avis comme utile
 */
export async function markReviewAsHelpful(
  reviewId: string,
  productId: string,
  userId: string
): Promise<void> {
  if (!reviewId || !productId || !userId) {
    throw new Error('Required parameters missing');
  }

  // Vérifier si l'utilisateur a déjà marqué cet avis comme utile
  const helpfulRef = doc(db, `products/${productId}/reviews/${reviewId}/helpful/${userId}`);
  const helpfulSnap = await getDoc(helpfulRef);

  if (helpfulSnap.exists()) {
    throw new Error('You have already marked this review as helpful');
  }

  // Marquer comme utile
  await setDoc(helpfulRef, {
    userId,
    markedAt: Timestamp.now(),
  });

  // Incrémenter le compteur
  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  await updateDoc(reviewRef, {
    helpful: increment(1),
  });
}

/**
 * Signaler un avis
 */
export async function reportReview(
  reviewId: string,
  productId: string,
  userId: string,
  reason: string
): Promise<void> {
  if (!reviewId || !productId || !userId || !reason) {
    throw new Error('Required parameters missing');
  }

  // Vérifier si l'utilisateur a déjà signalé cet avis
  const reportRef = doc(db, `products/${productId}/reviews/${reviewId}/reports/${userId}`);
  const reportSnap = await getDoc(reportRef);

  if (reportSnap.exists()) {
    throw new Error('You have already reported this review');
  }

  // Créer le signalement
  await setDoc(reportRef, {
    userId,
    reason,
    reportedAt: Timestamp.now(),
  });

  // Incrémenter le compteur
  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  await updateDoc(reviewRef, {
    reportCount: increment(1),
  });

  // Si le nombre de signalements dépasse un seuil, mettre en attente de modération
  const reviewSnap = await getDoc(reviewRef);
  const review = reviewSnap.data() as Review;
  if (review.reportCount >= 3) {
    await updateDoc(reviewRef, {
      status: 'pending',
    });
  }
}

// ========== UTILITAIRES ==========

/**
 * Vérifier si l'utilisateur a commandé ce produit
 */
export async function hasUserOrderedProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  try {
    // Rechercher dans les commandes de l'utilisateur
    const ordersRef = collection(db, 'orders');
    const q = query(
      ordersRef,
      where('userId', '==', userId),
      where('status', 'in', ['completed', 'delivered'])
    );
    const ordersSnapshot = await getDocs(q);

    // Vérifier si le produit est dans une des commandes
    for (const orderDoc of ordersSnapshot.docs) {
      const order = orderDoc.data();
      const hasProduct = order.items?.some((item: any) => item.productId === productId);
      if (hasProduct) {
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('Error checking user orders:', error);
    return false;
  }
}

/**
 * Obtenir les avis en attente de modération
 */
export async function getPendingReviews(): Promise<Review[]> {
  const productsRef = collection(db, 'products');
  const productsSnapshot = await getDocs(productsRef);

  const reviews: Review[] = [];

  for (const productDoc of productsSnapshot.docs) {
    const reviewsRef = collection(db, `products/${productDoc.id}/reviews`);
    const q = query(reviewsRef, where('status', '==', 'pending'));
    const reviewsSnapshot = await getDocs(q);

    reviewsSnapshot.docs.forEach((doc) => {
      reviews.push({
        id: doc.id,
        ...doc.data(),
      } as Review);
    });
  }

  return reviews.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
}

/**
 * Approuver un avis (Admin)
 */
export async function approveReview(reviewId: string, productId: string): Promise<void> {
  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  await updateDoc(reviewRef, {
    status: 'approved',
    updatedAt: Timestamp.now(),
  });

  await updateProductRatingStats(productId);
}

/**
 * Rejeter un avis (Admin)
 */
export async function rejectReview(reviewId: string, productId: string): Promise<void> {
  const reviewRef = doc(db, `products/${productId}/reviews/${reviewId}`);
  await updateDoc(reviewRef, {
    status: 'rejected',
    updatedAt: Timestamp.now(),
  });

  await updateProductRatingStats(productId);
}
