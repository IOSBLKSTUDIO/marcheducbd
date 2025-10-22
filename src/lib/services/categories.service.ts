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

export interface Category {
  id?: string;
  name: string; // Nom affiché (ex: "Fleurs CBD")
  slug: string; // URL-friendly (ex: "fleurs")
  description?: string;
  icon?: string; // Nom de l'icône Tabler (ex: "IconLeaf")
  image?: string; // URL de l'image de la catégorie
  order: number; // Ordre d'affichage (plus petit = premier)
  isActive: boolean; // Visible ou non
  parentId?: string; // Pour les sous-catégories (optionnel)
  productCount?: number; // Nombre de produits (calculé)
  featured?: boolean; // Mise en avant sur la page d'accueil
  metaTitle?: string; // SEO
  metaDescription?: string; // SEO
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CategoryWithChildren extends Category {
  children?: CategoryWithChildren[];
}

// ========== CRUD CATEGORIES ==========

export async function getCategories(): Promise<Category[]> {
  const categoriesRef = collection(db, 'categories');
  const q = query(categoriesRef, orderBy('order', 'asc'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Category[];
}

export async function getActiveCategories(): Promise<Category[]> {
  const categoriesRef = collection(db, 'categories');
  const q = query(
    categoriesRef,
    where('isActive', '==', true),
    orderBy('order', 'asc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Category[];
}

export async function getFeaturedCategories(): Promise<Category[]> {
  const categoriesRef = collection(db, 'categories');
  const q = query(
    categoriesRef,
    where('isActive', '==', true),
    where('featured', '==', true),
    orderBy('order', 'asc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Category[];
}

export async function getCategory(id: string): Promise<Category | null> {
  const categoryRef = doc(db, 'categories', id);
  const categorySnap = await getDoc(categoryRef);

  if (!categorySnap.exists()) {
    return null;
  }

  return { id: categorySnap.id, ...categorySnap.data() } as Category;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categoriesRef = collection(db, 'categories');
  const q = query(categoriesRef, where('slug', '==', slug));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const categoryDoc = snapshot.docs[0];
  return { id: categoryDoc.id, ...categoryDoc.data() } as Category;
}

export async function createCategory(
  category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  // Vérifier que le slug n'existe pas déjà
  const existing = await getCategoryBySlug(category.slug);
  if (existing) {
    throw new Error('Une catégorie avec ce slug existe déjà');
  }

  // Validation
  const validation = validateCategory(category);
  if (!validation.valid) {
    throw new Error(validation.errors.join(', '));
  }

  const categoriesRef = collection(db, 'categories');
  const newCategoryRef = doc(categoriesRef);

  const now = Timestamp.now();
  await setDoc(newCategoryRef, {
    ...category,
    createdAt: now,
    updatedAt: now,
  });

  return newCategoryRef.id;
}

export async function updateCategory(
  id: string,
  category: Partial<Category>
): Promise<void> {
  // Si le slug est modifié, vérifier qu'il n'existe pas
  if (category.slug) {
    const existing = await getCategoryBySlug(category.slug);
    if (existing && existing.id !== id) {
      throw new Error('Une catégorie avec ce slug existe déjà');
    }
  }

  // Validation
  const validation = validateCategory(category);
  if (!validation.valid) {
    throw new Error(validation.errors.join(', '));
  }

  const categoryRef = doc(db, 'categories', id);
  await updateDoc(categoryRef, {
    ...category,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  // Vérifier qu'aucun produit n'utilise cette catégorie
  const { getProducts } = await import('./products.service');
  const products = await getProducts();
  const productsInCategory = products.filter((p) => p.category === id);

  if (productsInCategory.length > 0) {
    throw new Error(
      `Impossible de supprimer cette catégorie. ${productsInCategory.length} produit(s) l'utilisent encore.`
    );
  }

  // Vérifier qu'il n'y a pas de sous-catégories
  const categories = await getCategories();
  const children = categories.filter((c) => c.parentId === id);

  if (children.length > 0) {
    throw new Error(
      `Impossible de supprimer cette catégorie. ${children.length} sous-catégorie(s) dépendent encore d'elle.`
    );
  }

  const categoryRef = doc(db, 'categories', id);
  await deleteDoc(categoryRef);
}

// ========== ARBRE HIÉRARCHIQUE ==========

/**
 * Construit un arbre hiérarchique des catégories
 */
export async function getCategoriesTree(): Promise<CategoryWithChildren[]> {
  const categories = await getActiveCategories();

  // Séparer les catégories racines et les sous-catégories
  const rootCategories = categories.filter((c) => !c.parentId);
  const childCategories = categories.filter((c) => c.parentId);

  // Fonction récursive pour construire l'arbre
  const buildTree = (parentId?: string): CategoryWithChildren[] => {
    return childCategories
      .filter((c) => c.parentId === parentId)
      .map((category) => ({
        ...category,
        children: buildTree(category.id),
      }));
  };

  // Ajouter les enfants aux catégories racines
  return rootCategories.map((category) => ({
    ...category,
    children: buildTree(category.id),
  }));
}

/**
 * Obtenir toutes les sous-catégories d'une catégorie
 */
export async function getSubCategories(parentId: string): Promise<Category[]> {
  const categoriesRef = collection(db, 'categories');
  const q = query(
    categoriesRef,
    where('parentId', '==', parentId),
    where('isActive', '==', true),
    orderBy('order', 'asc')
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Category[];
}

// ========== COMPTAGE PRODUITS ==========

/**
 * Mettre à jour le nombre de produits pour chaque catégorie
 */
export async function updateCategoriesProductCount(): Promise<void> {
  const { getProducts } = await import('./products.service');
  const categories = await getCategories();
  const products = await getProducts();

  for (const category of categories) {
    const count = products.filter((p) => p.category === category.slug).length;
    if (category.id) {
      await updateCategory(category.id, { productCount: count });
    }
  }
}

/**
 * Obtenir le nombre de produits pour une catégorie
 */
export async function getCategoryProductCount(categorySlug: string): Promise<number> {
  const { getProducts } = await import('./products.service');
  const products = await getProducts();
  return products.filter((p) => p.category === categorySlug).length;
}

// ========== VALIDATION ==========

export function validateCategory(category: Partial<Category>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!category.name || category.name.trim().length < 2) {
    errors.push('Le nom doit contenir au moins 2 caractères');
  }

  if (!category.slug || category.slug.trim().length < 2) {
    errors.push('Le slug doit contenir au moins 2 caractères');
  }

  // Vérifier le format du slug
  if (category.slug && !/^[a-z0-9-]+$/.test(category.slug)) {
    errors.push('Le slug ne peut contenir que des lettres minuscules, chiffres et tirets');
  }

  if (category.order !== undefined && category.order < 0) {
    errors.push("L'ordre doit être >= 0");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ========== UTILITAIRES ==========

/**
 * Générer un slug à partir d'un nom
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Retirer les accents
    .replace(/[^a-z0-9]+/g, '-') // Remplacer les caractères spéciaux par -
    .replace(/^-+|-+$/g, ''); // Retirer les - au début et à la fin
}

/**
 * Réorganiser l'ordre des catégories
 */
export async function reorderCategories(
  categoryIds: string[]
): Promise<void> {
  const updatePromises = categoryIds.map((id, index) =>
    updateCategory(id, { order: index })
  );

  await Promise.all(updatePromises);
}

/**
 * Initialiser les catégories par défaut
 */
export async function initializeDefaultCategories(): Promise<void> {
  const categories: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>[] = [
    {
      name: 'Fleurs CBD',
      slug: 'fleurs',
      description: 'Nos meilleures fleurs de CBD cultivées avec soin',
      icon: 'IconLeaf',
      order: 0,
      isActive: true,
      featured: true,
      metaTitle: 'Fleurs de CBD - Premium Quality',
      metaDescription:
        'Découvrez notre sélection de fleurs CBD premium, cultivées naturellement',
    },
    {
      name: 'Huiles CBD',
      slug: 'huiles',
      description: 'Huiles CBD full spectrum et broad spectrum',
      icon: 'IconDroplet',
      order: 1,
      isActive: true,
      featured: true,
      metaTitle: 'Huiles CBD - Concentrés naturels',
      metaDescription:
        'Huiles de CBD bio extraites par CO2 supercritique pour une qualité optimale',
    },
    {
      name: 'Résines CBD',
      slug: 'resines',
      description: 'Résines et hash CBD artisanaux',
      icon: 'IconDiamond',
      order: 2,
      isActive: true,
      featured: true,
      metaTitle: 'Résines CBD - Hash artisanal',
      metaDescription: 'Résines de CBD artisanales à fort taux de cannabidiol',
    },
    {
      name: 'Infusions',
      slug: 'infusions',
      description: 'Tisanes et infusions au CBD',
      icon: 'IconCup',
      order: 3,
      isActive: true,
      featured: false,
      metaTitle: 'Infusions CBD - Bien-être naturel',
      metaDescription: 'Tisanes et infusions au CBD pour des moments de détente',
    },
    {
      name: 'Cosmétiques',
      slug: 'cosmetiques',
      description: 'Crèmes, baumes et soins au CBD',
      icon: 'IconSparkles',
      order: 4,
      isActive: true,
      featured: false,
      metaTitle: 'Cosmétiques CBD - Soins naturels',
      metaDescription: 'Produits cosmétiques au CBD pour prendre soin de votre peau',
    },
    {
      name: 'E-liquides',
      slug: 'e-liquides',
      description: 'E-liquides CBD pour cigarette électronique',
      icon: 'IconVape',
      order: 5,
      isActive: true,
      featured: false,
      metaTitle: 'E-liquides CBD - Vape naturel',
      metaDescription: 'E-liquides au CBD pour une expérience de vape unique',
    },
    {
      name: 'Accessoires',
      slug: 'accessoires',
      description: 'Accessoires pour la consommation de CBD',
      icon: 'IconTool',
      order: 6,
      isActive: true,
      featured: false,
      metaTitle: 'Accessoires CBD - Équipement',
      metaDescription: 'Tout le matériel nécessaire pour consommer vos produits CBD',
    },
  ];

  for (const category of categories) {
    try {
      await createCategory(category);
    } catch (error) {
      console.error(`Erreur lors de la création de ${category.name}:`, error);
    }
  }
}

/**
 * Obtenir un résumé des catégories
 */
export async function getCategoriesSummary(): Promise<{
  total: number;
  active: number;
  featured: number;
  withProducts: number;
}> {
  const categories = await getCategories();
  const activeCategories = categories.filter((c) => c.isActive);

  return {
    total: categories.length,
    active: activeCategories.length,
    featured: activeCategories.filter((c) => c.featured).length,
    withProducts: categories.filter((c) => (c.productCount || 0) > 0).length,
  };
}
