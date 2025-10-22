/**
 * Script pour initialiser Firestore avec des données de démonstration
 * À exécuter une seule fois pour peupler la base de données
 */

import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { mockProducts } from '../mockData';

export const initializeFirestore = async () => {
  try {
    console.log('🚀 Initialisation de Firestore...');

    // Vérifier si des produits existent déjà
    const productsRef = collection(db, 'products');
    const existingProducts = await getDocs(productsRef);

    if (existingProducts.size > 0) {
      console.log('⚠️  Des produits existent déjà. Annulation de l\'initialisation.');
      console.log(`📦 ${existingProducts.size} produits trouvés dans la base.`);
      return;
    }

    // Ajouter les produits de démonstration
    console.log('📦 Ajout des produits de démonstration...');

    for (const product of mockProducts) {
      const { id, ...productData } = product; // Retirer l'ID pour laisser Firestore le générer
      await addDoc(productsRef, {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    console.log(`✅ ${mockProducts.length} produits ajoutés avec succès !`);
    console.log('🎉 Initialisation terminée !');

    return {
      success: true,
      productsAdded: mockProducts.length,
    };
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    throw error;
  }
};
