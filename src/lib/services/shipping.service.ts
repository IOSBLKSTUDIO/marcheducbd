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

export interface ShippingZone {
  id?: string;
  name: string;
  countries: string[];
  isActive: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ShippingMethod {
  id?: string;
  name: string;
  description: string;
  carrier: string; // Colissimo, Chronopost, Mondial Relay, etc.
  zoneId: string;
  type: 'flat' | 'weight' | 'price'; // Tarif fixe, par poids, par prix
  basePrice: number;

  // Pour tarif par poids
  weightRanges?: {
    minWeight: number; // en kg
    maxWeight: number;
    price: number;
  }[];

  // Pour tarif par prix
  priceRanges?: {
    minPrice: number;
    maxPrice: number;
    price: number;
  }[];

  freeShippingThreshold?: number; // Livraison gratuite à partir de X€
  estimatedDays: { min: number; max: number };
  trackingAvailable: boolean;
  isActive: boolean;
  priority: number; // Ordre d'affichage
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ShippingRate {
  methodId: string;
  methodName: string;
  carrier: string;
  price: number;
  estimatedDays: { min: number; max: number };
  trackingAvailable: boolean;
}

// ========== ZONES DE LIVRAISON ==========

export async function getShippingZones(): Promise<ShippingZone[]> {
  const zonesRef = collection(db, 'shipping_zones');
  const q = query(zonesRef, orderBy('name'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ShippingZone[];
}

export async function getShippingZone(id: string): Promise<ShippingZone | null> {
  const zoneRef = doc(db, 'shipping_zones', id);
  const zoneSnap = await getDoc(zoneRef);

  if (!zoneSnap.exists()) {
    return null;
  }

  return { id: zoneSnap.id, ...zoneSnap.data() } as ShippingZone;
}

export async function createShippingZone(zone: Omit<ShippingZone, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const zonesRef = collection(db, 'shipping_zones');
  const newZoneRef = doc(zonesRef);

  const now = Timestamp.now();
  await setDoc(newZoneRef, {
    ...zone,
    createdAt: now,
    updatedAt: now,
  });

  return newZoneRef.id;
}

export async function updateShippingZone(id: string, zone: Partial<ShippingZone>): Promise<void> {
  const zoneRef = doc(db, 'shipping_zones', id);
  await updateDoc(zoneRef, {
    ...zone,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteShippingZone(id: string): Promise<void> {
  // Vérifier qu'aucune méthode n'utilise cette zone
  const methodsRef = collection(db, 'shipping_methods');
  const q = query(methodsRef, where('zoneId', '==', id));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    throw new Error('Impossible de supprimer cette zone car des méthodes de livraison l\'utilisent');
  }

  const zoneRef = doc(db, 'shipping_zones', id);
  await deleteDoc(zoneRef);
}

// ========== MÉTHODES DE LIVRAISON ==========

export async function getShippingMethods(): Promise<ShippingMethod[]> {
  const methodsRef = collection(db, 'shipping_methods');
  const q = query(methodsRef, orderBy('priority'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ShippingMethod[];
}

export async function getActiveShippingMethods(): Promise<ShippingMethod[]> {
  const methodsRef = collection(db, 'shipping_methods');
  const q = query(methodsRef, where('isActive', '==', true), orderBy('priority'));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ShippingMethod[];
}

export async function getShippingMethod(id: string): Promise<ShippingMethod | null> {
  const methodRef = doc(db, 'shipping_methods', id);
  const methodSnap = await getDoc(methodRef);

  if (!methodSnap.exists()) {
    return null;
  }

  return { id: methodSnap.id, ...methodSnap.data() } as ShippingMethod;
}

export async function createShippingMethod(
  method: Omit<ShippingMethod, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const methodsRef = collection(db, 'shipping_methods');
  const newMethodRef = doc(methodsRef);

  const now = Timestamp.now();
  await setDoc(newMethodRef, {
    ...method,
    createdAt: now,
    updatedAt: now,
  });

  return newMethodRef.id;
}

export async function updateShippingMethod(id: string, method: Partial<ShippingMethod>): Promise<void> {
  const methodRef = doc(db, 'shipping_methods', id);
  await updateDoc(methodRef, {
    ...method,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteShippingMethod(id: string): Promise<void> {
  const methodRef = doc(db, 'shipping_methods', id);
  await deleteDoc(methodRef);
}

// ========== CALCUL DES FRAIS DE PORT ==========

export async function calculateShippingRates(
  country: string,
  cartTotal: number,
  cartWeight: number
): Promise<ShippingRate[]> {
  // Récupérer toutes les zones actives
  const zones = await getShippingZones();
  const zone = zones.find((z) => z.isActive && z.countries.includes(country));

  if (!zone) {
    return [];
  }

  // Récupérer les méthodes actives pour cette zone
  const methodsRef = collection(db, 'shipping_methods');
  const q = query(
    methodsRef,
    where('zoneId', '==', zone.id),
    where('isActive', '==', true),
    orderBy('priority')
  );
  const snapshot = await getDocs(q);

  const methods = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ShippingMethod[];

  const rates: ShippingRate[] = [];

  for (const method of methods) {
    let price = 0;

    // Vérifier livraison gratuite
    if (method.freeShippingThreshold && cartTotal >= method.freeShippingThreshold) {
      price = 0;
    } else {
      // Calculer selon le type
      switch (method.type) {
        case 'flat':
          price = method.basePrice;
          break;

        case 'weight':
          if (method.weightRanges) {
            const range = method.weightRanges.find(
              (r) => cartWeight >= r.minWeight && cartWeight <= r.maxWeight
            );
            if (range) {
              price = range.price;
            } else {
              // Poids hors plage, skip cette méthode
              continue;
            }
          }
          break;

        case 'price':
          if (method.priceRanges) {
            const range = method.priceRanges.find(
              (r) => cartTotal >= r.minPrice && cartTotal <= r.maxPrice
            );
            if (range) {
              price = range.price;
            } else {
              // Prix hors plage, skip cette méthode
              continue;
            }
          }
          break;
      }
    }

    rates.push({
      methodId: method.id!,
      methodName: method.name,
      carrier: method.carrier,
      price,
      estimatedDays: method.estimatedDays,
      trackingAvailable: method.trackingAvailable,
    });
  }

  return rates;
}

// ========== MÉTHODES UTILITAIRES ==========

export async function initializeDefaultShipping(): Promise<void> {
  // Créer la zone France par défaut
  const franceZoneId = await createShippingZone({
    name: 'France Métropolitaine',
    countries: ['France', 'FR'],
    isActive: true,
  });

  // Créer méthodes de livraison par défaut
  await createShippingMethod({
    name: 'Colissimo - Livraison Standard',
    description: 'Livraison à domicile en 2-3 jours ouvrés',
    carrier: 'Colissimo',
    zoneId: franceZoneId,
    type: 'price',
    basePrice: 0,
    priceRanges: [
      { minPrice: 0, maxPrice: 30, price: 5.90 },
      { minPrice: 30, maxPrice: 50, price: 4.90 },
      { minPrice: 50, maxPrice: 999999, price: 0 },
    ],
    freeShippingThreshold: 50,
    estimatedDays: { min: 2, max: 3 },
    trackingAvailable: true,
    isActive: true,
    priority: 1,
  });

  await createShippingMethod({
    name: 'Chronopost - Livraison Express',
    description: 'Livraison à domicile en 24h',
    carrier: 'Chronopost',
    zoneId: franceZoneId,
    type: 'flat',
    basePrice: 12.90,
    estimatedDays: { min: 1, max: 1 },
    trackingAvailable: true,
    isActive: true,
    priority: 2,
  });

  await createShippingMethod({
    name: 'Mondial Relay - Point Relais',
    description: 'Livraison en point relais en 3-4 jours',
    carrier: 'Mondial Relay',
    zoneId: franceZoneId,
    type: 'flat',
    basePrice: 3.90,
    freeShippingThreshold: 60,
    estimatedDays: { min: 3, max: 4 },
    trackingAvailable: true,
    isActive: true,
    priority: 3,
  });

  // Zone Europe
  const europeZoneId = await createShippingZone({
    name: 'Union Européenne',
    countries: [
      'Allemagne',
      'Belgique',
      'Espagne',
      'Italie',
      'Luxembourg',
      'Pays-Bas',
      'Portugal',
      'Autriche',
      'Suisse',
    ],
    isActive: true,
  });

  await createShippingMethod({
    name: 'Colissimo International',
    description: 'Livraison en Europe en 4-6 jours',
    carrier: 'Colissimo',
    zoneId: europeZoneId,
    type: 'flat',
    basePrice: 15.90,
    freeShippingThreshold: 100,
    estimatedDays: { min: 4, max: 6 },
    trackingAvailable: true,
    isActive: true,
    priority: 1,
  });
}
