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
import { getProductByIdById } from './products.service';

export interface BundleItem {
  productId: string;
  quantity: number;
}

export interface Bundle {
  id?: string;
  name: string;
  description: string;
  slug: string;
  items: BundleItem[]; // Produits inclus dans le pack
  bundlePrice: number; // Prix du pack
  regularPrice?: number; // Prix total si acheté séparément (calculé)
  savings?: number; // Économies réalisées (calculé)
  savingsPercentage?: number; // % d'économies (calculé)
  image?: string;
  category: string;
  isActive: boolean;
  stock?: number; // Stock du bundle (limité par le stock des produits inclus)
  featured?: boolean; // Mis en avant
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BundleWithDetails extends Bundle {
  productsDetails?: Array<{
    product: any;
    quantity: number;
  }>;
}

// ========== CRUD BUNDLES ==========

export async function getBundles(): Promise<Bundle[]> {
  const bundlesRef = collection(db, 'bundles');
  const q = query(bundlesRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);

  const bundles = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Bundle[];

  // Calculer les prix et économies
  const bundlesWithCalculations = await Promise.all(
    bundles.map(async (bundle) => await calculateBundlePricing(bundle))
  );

  return bundlesWithCalculations;
}

export async function getActiveBundles(): Promise<Bundle[]> {
  const bundlesRef = collection(db, 'bundles');
  const q = query(
    bundlesRef,
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  const bundles = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Bundle[];

  const bundlesWithCalculations = await Promise.all(
    bundles.map(async (bundle) => await calculateBundlePricing(bundle))
  );

  return bundlesWithCalculations;
}

export async function getFeaturedBundles(): Promise<Bundle[]> {
  const bundlesRef = collection(db, 'bundles');
  const q = query(
    bundlesRef,
    where('isActive', '==', true),
    where('featured', '==', true),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);

  const bundles = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Bundle[];

  const bundlesWithCalculations = await Promise.all(
    bundles.map(async (bundle) => await calculateBundlePricing(bundle))
  );

  return bundlesWithCalculations;
}

export async function getBundle(id: string): Promise<BundleWithDetails | null> {
  const bundleRef = doc(db, 'bundles', id);
  const bundleSnap = await getDoc(bundleRef);

  if (!bundleSnap.exists()) {
    return null;
  }

  const bundle = { id: bundleSnap.id, ...bundleSnap.data() } as Bundle;

  // Calculer les prix
  const bundleWithPricing = await calculateBundlePricing(bundle);

  // Récupérer les détails des produits
  const productsDetails = await Promise.all(
    bundle.items.map(async (item) => {
      const product = await getProductById(item.productId);
      return {
        product,
        quantity: item.quantity,
      };
    })
  );

  return {
    ...bundleWithPricing,
    productsDetails: productsDetails.filter((p) => p.product !== null),
  };
}

export async function getBundleBySlug(slug: string): Promise<BundleWithDetails | null> {
  const bundlesRef = collection(db, 'bundles');
  const q = query(bundlesRef, where('slug', '==', slug));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const bundleDoc = snapshot.docs[0];
  const bundle = { id: bundleDoc.id, ...bundleDoc.data() } as Bundle;

  const bundleWithPricing = await calculateBundlePricing(bundle);

  const productsDetails = await Promise.all(
    bundle.items.map(async (item) => {
      const product = await getProductById(item.productId);
      return {
        product,
        quantity: item.quantity,
      };
    })
  );

  return {
    ...bundleWithPricing,
    productsDetails: productsDetails.filter((p) => p.product !== null),
  };
}

export async function createBundle(
  bundle: Omit<Bundle, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  // Vérifier que le slug n'existe pas déjà
  const existing = await getBundleBySlug(bundle.slug);
  if (existing) {
    throw new Error('Un pack avec ce slug existe déjà');
  }

  // Vérifier que tous les produits existent
  for (const item of bundle.items) {
    const product = await getProductById(item.productId);
    if (!product) {
      throw new Error(`Le produit ${item.productId} n'existe pas`);
    }
  }

  const bundlesRef = collection(db, 'bundles');
  const newBundleRef = doc(bundlesRef);

  const now = Timestamp.now();
  await setDoc(newBundleRef, {
    ...bundle,
    createdAt: now,
    updatedAt: now,
  });

  return newBundleRef.id;
}

export async function updateBundle(id: string, bundle: Partial<Bundle>): Promise<void> {
  // Si le slug est modifié, vérifier qu'il n'existe pas
  if (bundle.slug) {
    const existing = await getBundleBySlug(bundle.slug);
    if (existing && existing.id !== id) {
      throw new Error('Un pack avec ce slug existe déjà');
    }
  }

  // Si les items sont modifiés, vérifier que les produits existent
  if (bundle.items) {
    for (const item of bundle.items) {
      const product = await getProductById(item.productId);
      if (!product) {
        throw new Error(`Le produit ${item.productId} n'existe pas`);
      }
    }
  }

  const bundleRef = doc(db, 'bundles', id);
  await updateDoc(bundleRef, {
    ...bundle,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteBundle(id: string): Promise<void> {
  const bundleRef = doc(db, 'bundles', id);
  await deleteDoc(bundleRef);
}

// ========== CALCULS ==========

export async function calculateBundlePricing(bundle: Bundle): Promise<Bundle> {
  // Calculer le prix total si acheté séparément
  let regularPrice = 0;

  for (const item of bundle.items) {
    const product = await getProductById(item.productId);
    if (product) {
      regularPrice += product.price * item.quantity;
    }
  }

  // Calculer les économies
  const savings = regularPrice - bundle.bundlePrice;
  const savingsPercentage = regularPrice > 0 ? Math.round((savings / regularPrice) * 100) : 0;

  return {
    ...bundle,
    regularPrice,
    savings,
    savingsPercentage,
  };
}

export async function getBundleStock(bundle: Bundle): Promise<number> {
  // Le stock du bundle est limité par le produit ayant le moins de stock
  let minStock = Infinity;

  for (const item of bundle.items) {
    const product = await getProductById(item.productId);
    if (product && product.stock !== undefined) {
      // Calculer combien de fois on peut faire ce bundle avec ce produit
      const availableForThisProduct = Math.floor(product.stock / item.quantity);
      minStock = Math.min(minStock, availableForThisProduct);
    }
  }

  return minStock === Infinity ? 0 : minStock;
}

export async function isBundleAvailable(bundleId: string): Promise<boolean> {
  const bundle = await getBundle(bundleId);
  if (!bundle || !bundle.isActive) {
    return false;
  }

  // Vérifier le stock
  const stock = await getBundleStock(bundle);
  return stock > 0;
}

// ========== UTILITAIRES ==========

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Retirer les accents
    .replace(/[^a-z0-9]+/g, '-') // Remplacer les caractères spéciaux par -
    .replace(/^-+|-+$/g, ''); // Retirer les - au début et à la fin
}

export async function initializeDefaultBundles(): Promise<void> {
  // Bundle découverte
  await createBundle({
    name: 'Pack Découverte CBD',
    description:
      'Découvrez le CBD avec notre pack spécial contenant une huile, une fleur et une infusion',
    slug: 'pack-decouverte-cbd',
    items: [
      { productId: 'exemple-huile-1', quantity: 1 },
      { productId: 'exemple-fleur-1', quantity: 1 },
      { productId: 'exemple-infusion-1', quantity: 1 },
    ],
    bundlePrice: 49.9,
    category: 'packs',
    isActive: true,
    featured: true,
  });

  // Bundle relaxation
  await createBundle({
    name: 'Pack Relaxation',
    description: 'Pack relaxation avec huile et infusion pour un moment de détente',
    slug: 'pack-relaxation',
    items: [
      { productId: 'exemple-huile-1', quantity: 2 },
      { productId: 'exemple-infusion-1', quantity: 3 },
    ],
    bundlePrice: 39.9,
    category: 'packs',
    isActive: true,
    featured: false,
  });

  // Bundle fleurs premium
  await createBundle({
    name: 'Pack Fleurs Premium',
    description: 'Sélection de nos meilleures fleurs CBD à prix réduit',
    slug: 'pack-fleurs-premium',
    items: [
      { productId: 'exemple-fleur-1', quantity: 2 },
      { productId: 'exemple-fleur-2', quantity: 2 },
      { productId: 'exemple-fleur-3', quantity: 1 },
    ],
    bundlePrice: 79.9,
    category: 'packs',
    isActive: true,
    featured: true,
  });
}

// ========== VALIDATION ==========

export function validateBundle(bundle: Partial<Bundle>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!bundle.name || bundle.name.trim().length < 3) {
    errors.push('Le nom du pack doit contenir au moins 3 caractères');
  }

  if (!bundle.description || bundle.description.trim().length < 10) {
    errors.push('La description doit contenir au moins 10 caractères');
  }

  if (!bundle.slug || bundle.slug.trim().length < 3) {
    errors.push('Le slug doit contenir au moins 3 caractères');
  }

  if (!bundle.items || bundle.items.length < 2) {
    errors.push('Un pack doit contenir au moins 2 produits');
  }

  if (bundle.items) {
    for (const item of bundle.items) {
      if (!item.productId || item.productId.trim().length === 0) {
        errors.push('Tous les produits doivent avoir un ID valide');
        break;
      }
      if (!item.quantity || item.quantity < 1) {
        errors.push('Les quantités doivent être supérieures à 0');
        break;
      }
    }
  }

  if (!bundle.bundlePrice || bundle.bundlePrice <= 0) {
    errors.push('Le prix du pack doit être supérieur à 0');
  }

  if (!bundle.category || bundle.category.trim().length === 0) {
    errors.push('Une catégorie est requise');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
