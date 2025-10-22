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
  Timestamp,
  increment,
} from 'firebase/firestore';

export interface Coupon {
  id?: string;
  code: string; // Code promo (ex: NOEL2024, BIENVENUE10)
  description: string;
  type: 'percentage' | 'fixed' | 'free_shipping'; // Pourcentage, montant fixe, livraison gratuite
  value: number; // Valeur (10 pour 10%, ou 5 pour 5€)

  // Conditions d'utilisation
  minPurchase?: number; // Montant minimum d'achat
  maxDiscount?: number; // Réduction maximale (pour les pourcentages)
  categories?: string[]; // Catégories éligibles (vide = toutes)
  products?: string[]; // Produits éligibles (vide = tous)
  firstOrderOnly?: boolean; // Réservé aux premières commandes
  userIds?: string[]; // Utilisateurs spécifiques (vide = tous)

  // Limites d'utilisation
  usageLimit?: number; // Nombre total d'utilisations max
  usageLimitPerUser?: number; // Nombre max par utilisateur
  usageCount: number; // Nombre d'utilisations actuelles

  // Dates de validité
  startDate: Timestamp;
  endDate: Timestamp;

  // État
  isActive: boolean;

  // Métadonnées
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CouponValidationResult {
  valid: boolean;
  message: string;
  discount?: number;
  freeShipping?: boolean;
}

export interface CouponUsage {
  couponId: string;
  userId: string;
  orderId: string;
  discountAmount: number;
  usedAt: Timestamp;
}

// ========== CRUD COUPONS ==========

export async function getCoupons(): Promise<Coupon[]> {
  const couponsRef = collection(db, 'coupons');
  const q = query(couponsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Coupon[];
}

export async function getActiveCoupons(): Promise<Coupon[]> {
  const couponsRef = collection(db, 'coupons');
  const q = query(couponsRef, where('isActive', '==', true), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Coupon[];
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const couponsRef = collection(db, 'coupons');
  const q = query(couponsRef, where('code', '==', code.toUpperCase()));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const couponDoc = snapshot.docs[0];
  return { id: couponDoc.id, ...couponDoc.data() } as Coupon;
}

export async function getCoupon(id: string): Promise<Coupon | null> {
  const couponRef = doc(db, 'coupons', id);
  const couponSnap = await getDoc(couponRef);

  if (!couponSnap.exists()) {
    return null;
  }

  return { id: couponSnap.id, ...couponSnap.data() } as Coupon;
}

export async function createCoupon(coupon: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  // Vérifier que le code n'existe pas déjà
  const existing = await getCouponByCode(coupon.code);
  if (existing) {
    throw new Error('Un coupon avec ce code existe déjà');
  }

  const couponsRef = collection(db, 'coupons');
  const newCouponRef = doc(couponsRef);

  const now = Timestamp.now();
  await setDoc(newCouponRef, {
    ...coupon,
    code: coupon.code.toUpperCase(), // Toujours en majuscules
    usageCount: 0,
    createdAt: now,
    updatedAt: now,
  });

  return newCouponRef.id;
}

export async function updateCoupon(id: string, coupon: Partial<Coupon>): Promise<void> {
  // Si le code est modifié, vérifier qu'il n'existe pas
  if (coupon.code) {
    const existing = await getCouponByCode(coupon.code);
    if (existing && existing.id !== id) {
      throw new Error('Un coupon avec ce code existe déjà');
    }
    coupon.code = coupon.code.toUpperCase();
  }

  const couponRef = doc(db, 'coupons', id);
  await updateDoc(couponRef, {
    ...coupon,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteCoupon(id: string): Promise<void> {
  const couponRef = doc(db, 'coupons', id);
  await deleteDoc(couponRef);
}

// ========== VALIDATION & APPLICATION ==========

export async function validateCoupon(
  code: string,
  userId: string,
  cartTotal: number,
  cartItems: { productId: string; category: string; quantity: number; price: number }[],
  isFirstOrder: boolean
): Promise<CouponValidationResult> {
  // Récupérer le coupon
  const coupon = await getCouponByCode(code);

  if (!coupon) {
    return {
      valid: false,
      message: 'Code promo invalide',
    };
  }

  // Vérifier si actif
  if (!coupon.isActive) {
    return {
      valid: false,
      message: 'Ce code promo n\'est plus actif',
    };
  }

  // Vérifier les dates
  const now = new Date();
  const startDate = coupon.startDate.toDate();
  const endDate = coupon.endDate.toDate();

  if (now < startDate) {
    return {
      valid: false,
      message: `Ce code promo sera valide à partir du ${startDate.toLocaleDateString('fr-FR')}`,
    };
  }

  if (now > endDate) {
    return {
      valid: false,
      message: 'Ce code promo est expiré',
    };
  }

  // Vérifier la limite d'utilisation globale
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return {
      valid: false,
      message: 'Ce code promo a atteint sa limite d\'utilisation',
    };
  }

  // Vérifier la limite d'utilisation par utilisateur
  if (coupon.usageLimitPerUser) {
    const usageCount = await getCouponUsageCountByUser(coupon.id!, userId);
    if (usageCount >= coupon.usageLimitPerUser) {
      return {
        valid: false,
        message: 'Vous avez déjà utilisé ce code promo le nombre maximum de fois',
      };
    }
  }

  // Vérifier si réservé aux utilisateurs spécifiques
  if (coupon.userIds && coupon.userIds.length > 0) {
    if (!coupon.userIds.includes(userId)) {
      return {
        valid: false,
        message: 'Ce code promo n\'est pas disponible pour votre compte',
      };
    }
  }

  // Vérifier si réservé aux premières commandes
  if (coupon.firstOrderOnly && !isFirstOrder) {
    return {
      valid: false,
      message: 'Ce code promo est réservé aux premières commandes',
    };
  }

  // Vérifier le montant minimum d'achat
  if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
    return {
      valid: false,
      message: `Montant minimum d'achat de ${coupon.minPurchase}€ requis`,
    };
  }

  // Vérifier les catégories éligibles
  if (coupon.categories && coupon.categories.length > 0) {
    const hasEligibleCategory = cartItems.some((item) =>
      coupon.categories!.includes(item.category)
    );
    if (!hasEligibleCategory) {
      return {
        valid: false,
        message: 'Ce code promo ne s\'applique pas aux produits de votre panier',
      };
    }
  }

  // Vérifier les produits éligibles
  if (coupon.products && coupon.products.length > 0) {
    const hasEligibleProduct = cartItems.some((item) =>
      coupon.products!.includes(item.productId)
    );
    if (!hasEligibleProduct) {
      return {
        valid: false,
        message: 'Ce code promo ne s\'applique pas aux produits de votre panier',
      };
    }
  }

  // Calculer la réduction
  let discount = 0;
  let freeShipping = false;

  switch (coupon.type) {
    case 'percentage':
      discount = (cartTotal * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      break;

    case 'fixed':
      discount = coupon.value;
      if (discount > cartTotal) {
        discount = cartTotal; // Ne pas avoir de total négatif
      }
      break;

    case 'free_shipping':
      freeShipping = true;
      discount = 0;
      break;
  }

  return {
    valid: true,
    message: 'Code promo appliqué avec succès',
    discount: Math.round(discount * 100) / 100, // Arrondir à 2 décimales
    freeShipping,
  };
}

export async function applyCoupon(
  couponId: string,
  userId: string,
  orderId: string,
  discountAmount: number
): Promise<void> {
  // Incrémenter le compteur d'utilisation du coupon
  const couponRef = doc(db, 'coupons', couponId);
  await updateDoc(couponRef, {
    usageCount: increment(1),
  });

  // Enregistrer l'utilisation
  const usageRef = collection(db, 'coupon_usage');
  const newUsageRef = doc(usageRef);
  await setDoc(newUsageRef, {
    couponId,
    userId,
    orderId,
    discountAmount,
    usedAt: Timestamp.now(),
  });
}

export async function getCouponUsageCountByUser(couponId: string, userId: string): Promise<number> {
  const usageRef = collection(db, 'coupon_usage');
  const q = query(usageRef, where('couponId', '==', couponId), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.size;
}

export async function getCouponUsageHistory(couponId: string): Promise<CouponUsage[]> {
  const usageRef = collection(db, 'coupon_usage');
  const q = query(usageRef, where('couponId', '==', couponId), orderBy('usedAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    ...doc.data(),
  })) as CouponUsage[];
}

// ========== UTILITAIRES ==========

export async function initializeDefaultCoupons(): Promise<void> {
  const now = Timestamp.now();
  const in30Days = Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  const in90Days = Timestamp.fromDate(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000));

  // Code de bienvenue
  await createCoupon({
    code: 'BIENVENUE10',
    description: 'Réduction de 10% pour les nouveaux clients',
    type: 'percentage',
    value: 10,
    maxDiscount: 20,
    minPurchase: 30,
    firstOrderOnly: true,
    usageCount: 0,
    startDate: now,
    endDate: in90Days,
    isActive: true,
  });

  // Livraison gratuite
  await createCoupon({
    code: 'FREEDELIVERY',
    description: 'Livraison gratuite sans minimum d\'achat',
    type: 'free_shipping',
    value: 0,
    usageLimit: 100,
    usageLimitPerUser: 1,
    usageCount: 0,
    startDate: now,
    endDate: in30Days,
    isActive: true,
  });

  // Réduction fixe
  await createCoupon({
    code: 'HAPPY5',
    description: '5€ de réduction',
    type: 'fixed',
    value: 5,
    minPurchase: 25,
    usageCount: 0,
    startDate: now,
    endDate: in30Days,
    isActive: true,
  });

  // Grosse réduction
  await createCoupon({
    code: 'MEGA20',
    description: '20% de réduction',
    type: 'percentage',
    value: 20,
    maxDiscount: 50,
    minPurchase: 50,
    usageLimit: 50,
    usageLimitPerUser: 1,
    usageCount: 0,
    startDate: now,
    endDate: in30Days,
    isActive: true,
  });
}

export function generateCouponCode(prefix: string = '', length: number = 8): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = prefix;
  const remainingLength = length - prefix.length;

  for (let i = 0; i < remainingLength; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return code;
}

// ========== WHEEL OF FORTUNE ==========

/**
 * Créer automatiquement un coupon depuis la roue de la chance
 * @param userId - ID de l'utilisateur qui a gagné
 * @param prizeType - Type de prix gagné ('5% OFF', '10% OFF', '15% OFF', 'Livraison gratuite')
 * @param expirationDays - Nombre de jours avant expiration (défaut: 7 jours)
 * @returns Le code du coupon créé
 */
export async function createWheelCoupon(
  userId: string,
  prizeType: string,
  expirationDays: number = 7
): Promise<string> {
  const now = Timestamp.now();
  const expirationDate = Timestamp.fromDate(
    new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000)
  );

  let couponData: Omit<Coupon, 'id' | 'createdAt' | 'updatedAt'>;

  // Générer un code unique basé sur le type et timestamp
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomSuffix = generateCouponCode('', 4);

  switch (prizeType) {
    case '5% OFF':
      couponData = {
        code: `WHEEL5-${timestamp}-${randomSuffix}`,
        description: '5% de réduction - Roue de la Chance',
        type: 'percentage',
        value: 5,
        maxDiscount: 10, // Max 10€ de réduction
        minPurchase: 20, // Minimum 20€ d'achat
        userIds: [userId], // Réservé à cet utilisateur uniquement
        usageLimit: 1, // Une seule utilisation globale
        usageLimitPerUser: 1, // Une seule utilisation par utilisateur
        usageCount: 0,
        startDate: now,
        endDate: expirationDate,
        isActive: true,
      };
      break;

    case '10% OFF':
      couponData = {
        code: `WHEEL10-${timestamp}-${randomSuffix}`,
        description: '10% de réduction - Roue de la Chance',
        type: 'percentage',
        value: 10,
        maxDiscount: 20, // Max 20€ de réduction
        minPurchase: 30, // Minimum 30€ d'achat
        userIds: [userId],
        usageLimit: 1,
        usageLimitPerUser: 1,
        usageCount: 0,
        startDate: now,
        endDate: expirationDate,
        isActive: true,
      };
      break;

    case '15% OFF':
      couponData = {
        code: `WHEEL15-${timestamp}-${randomSuffix}`,
        description: '15% de réduction - Roue de la Chance',
        type: 'percentage',
        value: 15,
        maxDiscount: 30, // Max 30€ de réduction
        minPurchase: 40, // Minimum 40€ d'achat
        userIds: [userId],
        usageLimit: 1,
        usageLimitPerUser: 1,
        usageCount: 0,
        startDate: now,
        endDate: expirationDate,
        isActive: true,
      };
      break;

    case 'Livraison gratuite':
      couponData = {
        code: `WHEELFREE-${timestamp}-${randomSuffix}`,
        description: 'Livraison gratuite - Roue de la Chance',
        type: 'free_shipping',
        value: 0,
        minPurchase: 0, // Pas de minimum
        userIds: [userId],
        usageLimit: 1,
        usageLimitPerUser: 1,
        usageCount: 0,
        startDate: now,
        endDate: expirationDate,
        isActive: true,
      };
      break;

    default:
      throw new Error(`Type de prix inconnu: ${prizeType}`);
  }

  // Créer le coupon dans Firebase
  const couponId = await createCoupon(couponData);

  console.log(`✅ Coupon créé pour l'utilisateur ${userId}: ${couponData.code} (expire le ${expirationDate.toDate().toLocaleDateString('fr-FR')})`);

  return couponData.code;
}

/**
 * Récupérer les coupons de la roue de la chance d'un utilisateur
 */
export async function getUserWheelCoupons(userId: string): Promise<Coupon[]> {
  const couponsRef = collection(db, 'coupons');
  const q = query(
    couponsRef,
    where('userIds', 'array-contains', userId),
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  // Filtrer uniquement les coupons de la roue (qui commencent par WHEEL)
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((coupon) => (coupon as Coupon).code.startsWith('WHEEL')) as Coupon[];
}
