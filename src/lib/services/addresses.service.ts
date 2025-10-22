import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

export interface Address {
  id?: string;
  userId: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
  createdAt?: any;
  updatedAt?: any;
}

const ADDRESSES_COLLECTION = 'addresses';

// Créer une nouvelle adresse
export const createAddress = async (address: Omit<Address, 'id'>): Promise<string> => {
  const addressesRef = collection(db, ADDRESSES_COLLECTION);

  // Si c'est l'adresse par défaut, retirer le flag des autres
  if (address.isDefault) {
    await unsetDefaultAddress(address.userId);
  }

  const docRef = await addDoc(addressesRef, {
    ...address,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
};

// Récupérer toutes les adresses d'un utilisateur
export const getUserAddresses = async (userId: string): Promise<Address[]> => {
  const addressesRef = collection(db, ADDRESSES_COLLECTION);
  const q = query(addressesRef, where('userId', '==', userId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Address[];
};

// Récupérer une adresse spécifique
export const getAddress = async (addressId: string): Promise<Address | null> => {
  const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);
  const addressSnap = await getDoc(addressRef);

  if (addressSnap.exists()) {
    return {
      id: addressSnap.id,
      ...addressSnap.data(),
    } as Address;
  }

  return null;
};

// Récupérer l'adresse par défaut d'un utilisateur
export const getDefaultAddress = async (userId: string): Promise<Address | null> => {
  const addressesRef = collection(db, ADDRESSES_COLLECTION);
  const q = query(
    addressesRef,
    where('userId', '==', userId),
    where('isDefault', '==', true)
  );
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as Address;
  }

  return null;
};

// Mettre à jour une adresse
export const updateAddress = async (
  addressId: string,
  updates: Partial<Address>
): Promise<void> => {
  const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);

  // Si on définit cette adresse comme défaut, retirer le flag des autres
  if (updates.isDefault && updates.userId) {
    await unsetDefaultAddress(updates.userId);
  }

  await updateDoc(addressRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

// Supprimer une adresse
export const deleteAddress = async (addressId: string): Promise<void> => {
  const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);
  await deleteDoc(addressRef);
};

// Définir une adresse comme défaut
export const setDefaultAddress = async (
  addressId: string,
  userId: string
): Promise<void> => {
  // Retirer le flag par défaut de toutes les adresses
  await unsetDefaultAddress(userId);

  // Définir la nouvelle adresse par défaut
  const addressRef = doc(db, ADDRESSES_COLLECTION, addressId);
  await updateDoc(addressRef, {
    isDefault: true,
    updatedAt: serverTimestamp(),
  });
};

// Retirer le flag par défaut de toutes les adresses d'un utilisateur
const unsetDefaultAddress = async (userId: string): Promise<void> => {
  const addressesRef = collection(db, ADDRESSES_COLLECTION);
  const q = query(
    addressesRef,
    where('userId', '==', userId),
    where('isDefault', '==', true)
  );
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const batch = writeBatch(db);
    querySnapshot.docs.forEach((doc) => {
      batch.update(doc.ref, { isDefault: false, updatedAt: serverTimestamp() });
    });
    await batch.commit();
  }
};
