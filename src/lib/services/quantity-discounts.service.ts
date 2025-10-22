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
} from 'firebase/firestore';

export interface DiscountTier {
  minQuantity: number; // Quantité minimale pour ce palier
  discountPercentage: number; // Pourcentage de réduction (ex: 10 pour 10%)
}

export interface QuantityDiscount {
  id?: string;
  name: string; // Nom de la règle (ex: "Réduction fleurs CBD")
  description?: string;
  type: 'product' | 'category' | 'global'; // Type de règle
  productId?: string; // Si type = 'product', ID du produit
  category?: string; // Si type = 'category', nom de la catégorie
  tiers: DiscountTier[]; // Paliers de réduction
  isActive: boolean;
  priority: number; // Priorité si plusieurs règles s'appliquent (plus haut = prioritaire)
  startDate?: Timestamp; // Date de début (optionnel)
  endDate?: Timestamp; // Date de fin (optionnel)
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ApplicableDiscount {
  discount: QuantityDiscount;
  applicableTier: DiscountTier | null;
  discountedPrice: number;
  savings: number;
}

// ========== CRUD QUANTITY DISCOUNTS ==========

export async function getQuantityDiscounts(): Promise<QuantityDiscount[]> {
  const discountsRef = collection(db, 'quantityDiscounts');
  const q = query(discountsRef, orderBy('priority', 'desc'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as QuantityDiscount[];
}

export async function getActiveQuantityDiscounts(): Promise<QuantityDiscount[]> {
  const discountsRef = collection(db, 'quantityDiscounts');
  const q = query(
    discountsRef,
    where('isActive', '==', true),
    orderBy('priority', 'desc'),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  const now = Timestamp.now();
  const discounts = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as QuantityDiscount[];

  // Filtrer par dates si définies
  return discounts.filter((discount) => {
    if (discount.startDate && discount.startDate > now) return false;
    if (discount.endDate && discount.endDate < now) return false;
    return true;
  });
}

export async function getQuantityDiscount(id: string): Promise<QuantityDiscount | null> {
  const discountRef = doc(db, 'quantityDiscounts', id);
  const discountSnap = await getDoc(discountRef);

  if (!discountSnap.exists()) {
    return null;
  }

  return { id: discountSnap.id, ...discountSnap.data() } as QuantityDiscount;
}

export async function createQuantityDiscount(
  discount: Omit<QuantityDiscount, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  // Validation
  const validation = validateQuantityDiscount(discount);
  if (!validation.valid) {
    throw new Error(validation.errors.join(', '));
  }

  const discountsRef = collection(db, 'quantityDiscounts');
  const newDiscountRef = doc(discountsRef);

  const now = Timestamp.now();
  await setDoc(newDiscountRef, {
    ...discount,
    createdAt: now,
    updatedAt: now,
  });

  return newDiscountRef.id;
}

export async function updateQuantityDiscount(
  id: string,
  discount: Partial<QuantityDiscount>
): Promise<void> {
  // Validation
  const validation = validateQuantityDiscount(discount);
  if (!validation.valid) {
    throw new Error(validation.errors.join(', '));
  }

  const discountRef = doc(db, 'quantityDiscounts', id);
  await updateDoc(discountRef, {
    ...discount,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteQuantityDiscount(id: string): Promise<void> {
  const discountRef = doc(db, 'quantityDiscounts', id);
  await deleteDoc(discountRef);
}

// ========== CALCULS ET APPLICATIONS ==========

/**
 * Obtenir les remises applicables pour un produit donné
 */
export async function getApplicableDiscounts(
  productId: string,
  category: string,
  quantity: number
): Promise<QuantityDiscount[]> {
  const activeDiscounts = await getActiveQuantityDiscounts();

  // Filtrer les remises applicables à ce produit
  const applicable = activeDiscounts.filter((discount) => {
    if (discount.type === 'global') return true;
    if (discount.type === 'product' && discount.productId === productId) return true;
    if (discount.type === 'category' && discount.category === category) return true;
    return false;
  });

  // Trier par priorité (plus haute en premier)
  return applicable.sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

/**
 * Calculer le meilleur prix avec remise pour une quantité donnée
 */
export async function calculateDiscountedPrice(
  productId: string,
  category: string,
  basePrice: number,
  quantity: number
): Promise<ApplicableDiscount | null> {
  const applicableDiscounts = await getApplicableDiscounts(productId, category, quantity);

  if (applicableDiscounts.length === 0) {
    return null;
  }

  // Prendre la première remise (plus haute priorité)
  const discount = applicableDiscounts[0];

  // Trouver le palier applicable
  const applicableTier = getApplicableTier(discount.tiers, quantity);

  if (!applicableTier) {
    return null;
  }

  // Calculer le prix avec remise
  const discountAmount = (basePrice * applicableTier.discountPercentage) / 100;
  const discountedPrice = basePrice - discountAmount;
  const savings = discountAmount * quantity;

  return {
    discount,
    applicableTier,
    discountedPrice,
    savings,
  };
}

/**
 * Obtenir le palier applicable pour une quantité donnée
 */
export function getApplicableTier(
  tiers: DiscountTier[],
  quantity: number
): DiscountTier | null {
  // Trier les paliers par quantité minimale (du plus grand au plus petit)
  const sortedTiers = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);

  // Trouver le premier palier où la quantité est >= minQuantity
  for (const tier of sortedTiers) {
    if (quantity >= tier.minQuantity) {
      return tier;
    }
  }

  return null;
}

/**
 * Obtenir tous les paliers possibles pour un produit
 */
export async function getDiscountTiersForProduct(
  productId: string,
  category: string,
  basePrice: number
): Promise<
  Array<{
    quantity: number;
    discountPercentage: number;
    pricePerUnit: number;
    totalPrice: number;
    savings: number;
  }>
> {
  const applicableDiscounts = await getApplicableDiscounts(productId, category, 1);

  if (applicableDiscounts.length === 0) {
    return [];
  }

  const discount = applicableDiscounts[0];
  const tiers = [...discount.tiers].sort((a, b) => a.minQuantity - b.minQuantity);

  return tiers.map((tier) => {
    const discountAmount = (basePrice * tier.discountPercentage) / 100;
    const pricePerUnit = basePrice - discountAmount;
    const totalPrice = pricePerUnit * tier.minQuantity;
    const savings = discountAmount * tier.minQuantity;

    return {
      quantity: tier.minQuantity,
      discountPercentage: tier.discountPercentage,
      pricePerUnit,
      totalPrice,
      savings,
    };
  });
}

// ========== VALIDATION ==========

export function validateQuantityDiscount(discount: Partial<QuantityDiscount>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!discount.name || discount.name.trim().length < 3) {
    errors.push('Le nom doit contenir au moins 3 caractères');
  }

  if (!discount.type || !['product', 'category', 'global'].includes(discount.type)) {
    errors.push('Le type doit être "product", "category" ou "global"');
  }

  if (discount.type === 'product' && (!discount.productId || discount.productId.trim().length === 0)) {
    errors.push('Un ID de produit est requis pour les remises de type "product"');
  }

  if (discount.type === 'category' && (!discount.category || discount.category.trim().length === 0)) {
    errors.push('Une catégorie est requise pour les remises de type "category"');
  }

  if (!discount.tiers || discount.tiers.length === 0) {
    errors.push('Au moins un palier de réduction est requis');
  }

  if (discount.tiers) {
    for (const tier of discount.tiers) {
      if (!tier.minQuantity || tier.minQuantity < 1) {
        errors.push('Les quantités minimales doivent être >= 1');
        break;
      }
      if (tier.discountPercentage === undefined || tier.discountPercentage < 0 || tier.discountPercentage > 100) {
        errors.push('Les pourcentages de réduction doivent être entre 0 et 100');
        break;
      }
    }

    // Vérifier qu'il n'y a pas de doublons de quantités
    const quantities = discount.tiers.map((t) => t.minQuantity);
    const uniqueQuantities = new Set(quantities);
    if (quantities.length !== uniqueQuantities.size) {
      errors.push('Chaque palier doit avoir une quantité minimale unique');
    }
  }

  if (discount.priority !== undefined && discount.priority < 0) {
    errors.push('La priorité doit être >= 0');
  }

  if (discount.startDate && discount.endDate) {
    if (discount.startDate > discount.endDate) {
      errors.push('La date de début doit être avant la date de fin');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ========== UTILITAIRES ==========

/**
 * Initialiser des remises quantité par défaut
 */
export async function initializeDefaultQuantityDiscounts(): Promise<void> {
  // Remise globale sur toutes les fleurs
  await createQuantityDiscount({
    name: 'Remise Quantité Fleurs CBD',
    description: 'Plus vous achetez, plus vous économisez !',
    type: 'category',
    category: 'fleurs',
    tiers: [
      { minQuantity: 3, discountPercentage: 10 },
      { minQuantity: 5, discountPercentage: 15 },
      { minQuantity: 10, discountPercentage: 20 },
    ],
    isActive: true,
    priority: 100,
  });

  // Remise globale sur les huiles
  await createQuantityDiscount({
    name: 'Remise Quantité Huiles CBD',
    description: 'Économisez sur vos huiles CBD en achetant en gros',
    type: 'category',
    category: 'huiles',
    tiers: [
      { minQuantity: 2, discountPercentage: 10 },
      { minQuantity: 4, discountPercentage: 15 },
      { minQuantity: 6, discountPercentage: 20 },
    ],
    isActive: true,
    priority: 100,
  });

  // Remise globale générale
  await createQuantityDiscount({
    name: 'Remise Quantité Générale',
    description: 'Remise sur tous les produits en gros',
    type: 'global',
    tiers: [
      { minQuantity: 5, discountPercentage: 5 },
      { minQuantity: 10, discountPercentage: 10 },
    ],
    isActive: true,
    priority: 50, // Priorité plus basse que les remises spécifiques
  });
}

/**
 * Obtenir un résumé des remises actives
 */
export async function getDiscountsSummary(): Promise<{
  total: number;
  active: number;
  byType: { product: number; category: number; global: number };
}> {
  const allDiscounts = await getQuantityDiscounts();
  const activeDiscounts = allDiscounts.filter((d) => d.isActive);

  const byType = {
    product: activeDiscounts.filter((d) => d.type === 'product').length,
    category: activeDiscounts.filter((d) => d.type === 'category').length,
    global: activeDiscounts.filter((d) => d.type === 'global').length,
  };

  return {
    total: allDiscounts.length,
    active: activeDiscounts.length,
    byType,
  };
}
