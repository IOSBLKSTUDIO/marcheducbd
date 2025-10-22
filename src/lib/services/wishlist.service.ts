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
import { getProduct } from './products.service';
import { Product } from '@/types';

export interface WishlistItem {
  id?: string;
  userId: string;
  productId: string;
  addedAt: Timestamp;
}

export interface WishlistItemWithProduct extends WishlistItem {
  product: Product | null;
}

// ========== CRUD WISHLIST ==========

/**
 * Ajouter un produit à la wishlist d'un utilisateur
 */
export async function addToWishlist(userId: string, productId: string): Promise<void> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  // Vérifier que le produit existe
  const product = await getProduct(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  // Vérifier si le produit n'est pas déjà dans la wishlist
  const exists = await isInWishlist(userId, productId);
  if (exists) {
    throw new Error('Product already in wishlist');
  }

  const wishlistRef = doc(db, `wishlists/${userId}/items/${productId}`);
  await setDoc(wishlistRef, {
    userId,
    productId,
    addedAt: Timestamp.now(),
  });
}

/**
 * Retirer un produit de la wishlist
 */
export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  if (!productId) {
    throw new Error('Product ID is required');
  }

  const wishlistRef = doc(db, `wishlists/${userId}/items/${productId}`);
  await deleteDoc(wishlistRef);
}

/**
 * Vérifier si un produit est dans la wishlist
 */
export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
  if (!userId || !productId) {
    return false;
  }

  const wishlistRef = doc(db, `wishlists/${userId}/items/${productId}`);
  const wishlistSnap = await getDoc(wishlistRef);
  return wishlistSnap.exists();
}

/**
 * Obtenir tous les items de la wishlist d'un utilisateur
 */
export async function getWishlist(userId: string): Promise<WishlistItem[]> {
  if (!userId) {
    return [];
  }

  const wishlistRef = collection(db, `wishlists/${userId}/items`);
  const snapshot = await getDocs(wishlistRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as WishlistItem[];
}

/**
 * Obtenir la wishlist avec les détails des produits
 */
export async function getWishlistWithProducts(
  userId: string
): Promise<WishlistItemWithProduct[]> {
  const wishlistItems = await getWishlist(userId);

  const wishlistWithProducts = await Promise.all(
    wishlistItems.map(async (item) => {
      const product = await getProduct(item.productId);
      return {
        ...item,
        product,
      };
    })
  );

  // Filtrer les items dont le produit n'existe plus
  return wishlistWithProducts.filter((item) => item.product !== null);
}

/**
 * Obtenir le nombre d'items dans la wishlist
 */
export async function getWishlistCount(userId: string): Promise<number> {
  if (!userId) {
    return 0;
  }

  const wishlist = await getWishlist(userId);
  return wishlist.length;
}

/**
 * Vider complètement la wishlist
 */
export async function clearWishlist(userId: string): Promise<void> {
  if (!userId) {
    throw new Error('User ID is required');
  }

  const wishlistItems = await getWishlist(userId);

  await Promise.all(
    wishlistItems.map((item) => removeFromWishlist(userId, item.productId))
  );
}

/**
 * Toggle : ajouter ou retirer un produit de la wishlist
 */
export async function toggleWishlist(userId: string, productId: string): Promise<boolean> {
  const isIn = await isInWishlist(userId, productId);

  if (isIn) {
    await removeFromWishlist(userId, productId);
    return false; // Removed
  } else {
    await addToWishlist(userId, productId);
    return true; // Added
  }
}

/**
 * Déplacer tous les produits de la wishlist vers le panier
 * Retourne les IDs des produits qui ont été déplacés
 */
export async function moveWishlistToCart(
  userId: string
): Promise<{ productIds: string[]; unavailableProductIds: string[] }> {
  const wishlistWithProducts = await getWishlistWithProducts(userId);

  const productIds: string[] = [];
  const unavailableProductIds: string[] = [];

  for (const item of wishlistWithProducts) {
    if (item.product && item.product.stock > 0) {
      productIds.push(item.productId);
    } else {
      unavailableProductIds.push(item.productId);
    }
  }

  return { productIds, unavailableProductIds };
}

// ========== UTILITAIRES ==========

/**
 * Nettoyer la wishlist des produits qui n'existent plus
 */
export async function cleanupWishlist(userId: string): Promise<number> {
  const wishlistItems = await getWishlist(userId);
  let removedCount = 0;

  for (const item of wishlistItems) {
    const product = await getProduct(item.productId);
    if (!product) {
      await removeFromWishlist(userId, item.productId);
      removedCount++;
    }
  }

  return removedCount;
}

/**
 * Obtenir les produits de la wishlist qui sont en stock
 */
export async function getAvailableWishlistItems(
  userId: string
): Promise<WishlistItemWithProduct[]> {
  const wishlistWithProducts = await getWishlistWithProducts(userId);
  return wishlistWithProducts.filter(
    (item) => item.product && item.product.stock > 0
  );
}

/**
 * Obtenir les produits de la wishlist qui sont en rupture de stock
 */
export async function getUnavailableWishlistItems(
  userId: string
): Promise<WishlistItemWithProduct[]> {
  const wishlistWithProducts = await getWishlistWithProducts(userId);
  return wishlistWithProducts.filter(
    (item) => item.product && item.product.stock === 0
  );
}
