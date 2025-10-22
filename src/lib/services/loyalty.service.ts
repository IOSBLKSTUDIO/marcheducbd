import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { LoyaltyTier, LoyaltyTierConfig, LoyaltyTransaction } from '@/types';

// Configuration des niveaux de fidélité
export const LOYALTY_TIERS: Record<LoyaltyTier, LoyaltyTierConfig> = {
  nouveau: {
    tier: 'nouveau',
    name: 'Nouveau',
    minPoints: 0,
    maxPoints: 99,
    pointsBonus: 0,
    freeShippingThreshold: 50,
    benefits: [
      '1€ dépensé = 1 point',
      'Livraison gratuite dès 50€',
      '10 points de bienvenue offerts',
    ],
    color: '#9CA3AF',
    icon: '🌱',
  },
  bronze: {
    tier: 'bronze',
    name: 'Bronze',
    minPoints: 100,
    maxPoints: 499,
    pointsBonus: 0,
    freeShippingThreshold: 50,
    benefits: [
      '1€ dépensé = 1 point',
      'Livraison gratuite dès 50€',
      '-5% sur votre mois d\'anniversaire',
      'Notification des nouveautés en avant-première',
    ],
    color: '#CD7F32',
    icon: '🥉',
  },
  silver: {
    tier: 'silver',
    name: 'Argent',
    minPoints: 500,
    maxPoints: 1999,
    pointsBonus: 10,
    freeShippingThreshold: 40,
    benefits: [
      '+10% de points bonus sur chaque achat',
      'Livraison gratuite dès 40€',
      '-10% sur votre mois d\'anniversaire',
      'Accès anticipé aux promotions (48h)',
      'Un échantillon offert tous les 3 mois',
    ],
    color: '#C0C0C0',
    icon: '🥈',
  },
  gold: {
    tier: 'gold',
    name: 'Or',
    minPoints: 2000,
    maxPoints: 4999,
    pointsBonus: 20,
    freeShippingThreshold: 30,
    benefits: [
      '+20% de points bonus sur chaque achat',
      'Livraison gratuite dès 30€',
      '-15% sur votre mois d\'anniversaire',
      'Accès anticipé aux promotions (1 semaine)',
      'Un échantillon offert tous les 2 mois',
      'Support client prioritaire',
    ],
    color: '#FFD700',
    icon: '🥇',
  },
  platinum: {
    tier: 'platinum',
    name: 'Platine',
    minPoints: 5000,
    maxPoints: null,
    pointsBonus: 30,
    freeShippingThreshold: 0,
    benefits: [
      '+30% de points bonus sur chaque achat',
      'Livraison toujours gratuite',
      '-20% sur votre mois d\'anniversaire',
      'Accès exclusif aux nouvelles collections',
      'Un produit gratuit offert tous les mois',
      'Invitations aux événements exclusifs',
      'Support VIP dédié',
    ],
    color: '#E5E4E2',
    icon: '💎',
  },
};

// Taux de conversion points -> euros (100 points = 10€)
export const POINTS_TO_EURO_RATE = 0.1;

// Minimum de points pour utiliser
export const MIN_POINTS_TO_REDEEM = 50;

/**
 * Calcule le niveau de fidélité basé sur le total de points gagnés
 */
export const calculateTier = (totalPointsEarned: number): LoyaltyTier => {
  if (totalPointsEarned >= LOYALTY_TIERS.platinum.minPoints) return 'platinum';
  if (totalPointsEarned >= LOYALTY_TIERS.gold.minPoints) return 'gold';
  if (totalPointsEarned >= LOYALTY_TIERS.silver.minPoints) return 'silver';
  if (totalPointsEarned >= LOYALTY_TIERS.bronze.minPoints) return 'bronze';
  return 'nouveau';
};

/**
 * Calcule les points à gagner avec le bonus du niveau
 */
export const calculatePointsWithBonus = (
  amount: number,
  tier: LoyaltyTier
): number => {
  const basePoints = Math.floor(amount); // 1€ = 1 point
  const bonusPercentage = LOYALTY_TIERS[tier].pointsBonus;
  const bonus = Math.floor((basePoints * bonusPercentage) / 100);
  return basePoints + bonus;
};

/**
 * Obtient le seuil de livraison gratuite pour un niveau
 */
export const getFreeShippingThreshold = (tier: LoyaltyTier): number => {
  return LOYALTY_TIERS[tier].freeShippingThreshold;
};

/**
 * Calcule les frais de livraison en fonction du montant et du niveau
 */
export const calculateShippingCost = (
  amount: number,
  tier: LoyaltyTier = 'nouveau'
): number => {
  const threshold = getFreeShippingThreshold(tier);
  if (threshold === 0 || amount >= threshold) {
    return 0;
  }
  return 5.9; // Frais de livraison standard
};

/**
 * Initialise le système de fidélité pour un nouvel utilisateur
 */
export const initializeLoyalty = async (userId: string): Promise<void> => {
  const WELCOME_POINTS = 10;

  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    loyaltyPoints: WELCOME_POINTS,
    loyaltyTier: 'nouveau',
    totalPointsEarned: WELCOME_POINTS,
    updatedAt: serverTimestamp(),
  });

  // Créer une transaction pour les points de bienvenue
  const transactionsRef = collection(db, 'loyaltyTransactions');
  await addDoc(transactionsRef, {
    userId,
    type: 'earn',
    points: WELCOME_POINTS,
    description: '🎁 Points de bienvenue',
    createdAt: serverTimestamp(),
  });
};

/**
 * Ajoute des points de fidélité
 */
export const addLoyaltyPoints = async (
  userId: string,
  points: number,
  orderId: string,
  description: string
): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error('Utilisateur non trouvé');
  }

  const userData = userSnap.data();
  const currentPoints = userData.loyaltyPoints || 0;
  const totalEarned = (userData.totalPointsEarned || 0) + points;
  const newTier = calculateTier(totalEarned);

  // Mettre à jour les points de l'utilisateur
  await updateDoc(userRef, {
    loyaltyPoints: currentPoints + points,
    totalPointsEarned: totalEarned,
    loyaltyTier: newTier,
    updatedAt: serverTimestamp(),
  });

  // Créer une transaction dans l'historique
  const transactionsRef = collection(db, 'loyaltyTransactions');
  await addDoc(transactionsRef, {
    userId,
    type: 'earn',
    points,
    orderId,
    description,
    createdAt: serverTimestamp(),
  });
};

/**
 * Utilise des points de fidélité
 */
export const redeemLoyaltyPoints = async (
  userId: string,
  points: number,
  orderId: string,
  description: string
): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error('Utilisateur non trouvé');
  }

  const userData = userSnap.data();
  const currentPoints = userData.loyaltyPoints || 0;

  if (currentPoints < points) {
    throw new Error('Points insuffisants');
  }

  if (points < MIN_POINTS_TO_REDEEM) {
    throw new Error(`Minimum ${MIN_POINTS_TO_REDEEM} points requis`);
  }

  // Déduire les points
  await updateDoc(userRef, {
    loyaltyPoints: currentPoints - points,
    updatedAt: serverTimestamp(),
  });

  // Créer une transaction dans l'historique
  const transactionsRef = collection(db, 'loyaltyTransactions');
  await addDoc(transactionsRef, {
    userId,
    type: 'redeem',
    points: -points, // Négatif pour indiquer une utilisation
    orderId,
    description,
    createdAt: serverTimestamp(),
  });
};

/**
 * Déduit des points de fidélité (ex: annulation de commande)
 */
export const deductLoyaltyPoints = async (
  userId: string,
  points: number,
  orderId: string,
  description: string
): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error('Utilisateur non trouvé');
  }

  const userData = userSnap.data();
  const currentPoints = userData.loyaltyPoints || 0;
  const totalEarned = userData.totalPointsEarned || 0;

  // Calculer les nouveaux totaux
  const newPoints = Math.max(0, currentPoints - points);
  const newTotalEarned = Math.max(0, totalEarned - points);
  const newTier = calculateTier(newTotalEarned);

  // Mettre à jour les points de l'utilisateur
  await updateDoc(userRef, {
    loyaltyPoints: newPoints,
    totalPointsEarned: newTotalEarned,
    loyaltyTier: newTier,
    updatedAt: serverTimestamp(),
  });

  // Créer une transaction dans l'historique
  const transactionsRef = collection(db, 'loyaltyTransactions');
  await addDoc(transactionsRef, {
    userId,
    type: 'deduct',
    points: -points, // Négatif pour indiquer une déduction
    orderId,
    description,
    createdAt: serverTimestamp(),
  });
};

/**
 * Récupère l'historique des transactions de fidélité
 */
export const getLoyaltyTransactions = async (
  userId: string
): Promise<LoyaltyTransaction[]> => {
  const transactionsRef = collection(db, 'loyaltyTransactions');
  const q = query(
    transactionsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as LoyaltyTransaction[];
};

/**
 * Calcule la réduction en euros pour un nombre de points
 */
export const pointsToEuro = (points: number): number => {
  return points * POINTS_TO_EURO_RATE;
};

/**
 * Calcule le nombre de points nécessaires pour une réduction
 */
export const euroToPoints = (euros: number): number => {
  return Math.ceil(euros / POINTS_TO_EURO_RATE);
};

/**
 * Obtient les points manquants pour atteindre le prochain niveau
 */
export const getPointsToNextTier = (totalPointsEarned: number): {
  nextTier: LoyaltyTier | null;
  pointsNeeded: number;
} => {
  const currentTier = calculateTier(totalPointsEarned);

  if (currentTier === 'platinum') {
    return { nextTier: null, pointsNeeded: 0 };
  }

  const tierOrder: LoyaltyTier[] = ['nouveau', 'bronze', 'silver', 'gold', 'platinum'];
  const currentIndex = tierOrder.indexOf(currentTier);
  const nextTier = tierOrder[currentIndex + 1];
  const pointsNeeded = LOYALTY_TIERS[nextTier].minPoints - totalPointsEarned;

  return { nextTier, pointsNeeded };
};
