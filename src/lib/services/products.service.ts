import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Product, ProductCategory } from '@/types';

const COLLECTION_NAME = 'products';

// Convertir les données Firestore en Product
const convertToProduct = (id: string, data: any): Product => {
  return {
    id,
    name: data.name,
    description: data.description,
    price: data.price,
    category: data.category as ProductCategory,
    image: data.image || '',
    stock: data.stock,
    thcContent: data.thcContent,
    cbdContent: data.cbdContent,
    rating: data.rating,
    reviews: data.reviews,
    featured: data.featured || false,
  };
};

// Récupérer tous les produits
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const productsRef = collection(db, COLLECTION_NAME);
    const snapshot = await getDocs(productsRef);

    return snapshot.docs.map((doc) => convertToProduct(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// Récupérer un produit par ID
export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const productRef = doc(db, COLLECTION_NAME, id);
    const snapshot = await getDoc(productRef);

    if (!snapshot.exists()) {
      return null;
    }

    return convertToProduct(snapshot.id, snapshot.data());
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
};

// Récupérer les produits par catégorie
export const getProductsByCategory = async (
  category: ProductCategory
): Promise<Product[]> => {
  try {
    const productsRef = collection(db, COLLECTION_NAME);
    const q = query(productsRef, where('category', '==', category));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToProduct(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw error;
  }
};

// Récupérer les produits en vedette
export const getFeaturedProducts = async (): Promise<Product[]> => {
  try {
    const productsRef = collection(db, COLLECTION_NAME);
    const q = query(productsRef, where('featured', '==', true));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => convertToProduct(doc.id, doc.data()));
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
};

// Ajouter un nouveau produit
export const addProduct = async (product: Omit<Product, 'id'>): Promise<string> => {
  try {
    const productsRef = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(productsRef, {
      ...product,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

// Mettre à jour un produit
export const updateProduct = async (
  id: string,
  updates: Partial<Omit<Product, 'id'>>
): Promise<void> => {
  try {
    const productRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(productRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

// Supprimer un produit
export const deleteProduct = async (id: string): Promise<void> => {
  try {
    const productRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(productRef);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

// Mettre à jour le stock d'un produit
export const updateProductStock = async (
  id: string,
  quantity: number
): Promise<void> => {
  try {
    const productRef = doc(db, COLLECTION_NAME, id);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) {
      throw new Error('Product not found');
    }

    const currentStock = productSnap.data().stock;
    const newStock = currentStock + quantity;

    if (newStock < 0) {
      throw new Error('Insufficient stock');
    }

    await updateDoc(productRef, {
      stock: newStock,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating product stock:', error);
    throw error;
  }
};
