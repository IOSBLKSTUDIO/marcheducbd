import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';

export interface ShopSettings {
  // Informations générales
  shopName: string;
  shopDescription: string;
  shopEmail: string;
  shopPhone: string;
  shopAddress: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };

  // Paramètres de TVA
  taxSettings: {
    enabled: boolean;
    defaultRate: number; // Taux par défaut (ex: 20 pour 20%)
    displayPricesWithTax: boolean; // Afficher TTC ou HT
  };

  // Devise
  currency: {
    code: string; // EUR, USD, etc.
    symbol: string; // €, $, etc.
    position: 'before' | 'after'; // Position du symbole
    decimalSeparator: string; // , ou .
    thousandSeparator: string; // . ou ,
  };

  // Notifications email
  emailNotifications: {
    orderConfirmation: boolean; // Email de confirmation de commande
    orderStatusUpdate: boolean; // Email de mise à jour du statut
    lowStockAlert: boolean; // Alerte de stock faible
    adminEmail: string; // Email de l'admin pour les notifications
    fromEmail: string; // Email expéditeur
    fromName: string; // Nom expéditeur
  };

  // Paiement
  payment: {
    stripePublicKey: string;
    stripeSecretKey: string;
    paymentMethods: {
      card: boolean;
      sepa: boolean;
      ideal: boolean;
    };
    testMode: boolean;
  };

  // Vérification d'âge
  ageVerification: {
    enabled: boolean;
    minimumAge: number;
    mode: 'modal' | 'page'; // Modal popup ou page dédiée
    message: string;
  };

  // Programme de fidélité
  loyaltyProgram: {
    enabled: boolean;
    pointsPerEuro: number; // Points gagnés par euro dépensé
    euroPerPoint: number; // Valeur en euros d'un point
    welcomeBonus: number; // Bonus à l'inscription
    birthdayBonus: number; // Bonus anniversaire
  };

  // Réseaux sociaux
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    tiktok?: string;
  };

  // Informations légales
  legal: {
    siret: string;
    tva: string;
    companyName: string;
    legalRepresentative: string;
  };

  // SEO
  seo: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    googleAnalyticsId?: string;
    facebookPixelId?: string;
  };

  // Maintenance
  maintenance: {
    enabled: boolean;
    message: string;
    allowedIPs: string[]; // IPs autorisées même en maintenance
  };

  // Stock
  stock: {
    trackInventory: boolean;
    allowBackorders: boolean;
    lowStockThreshold: number;
    showStockQuantity: boolean; // Afficher le stock restant aux clients
  };

  // Métadonnées
  updatedAt?: Timestamp;
  updatedBy?: string;
}

const SETTINGS_DOC_ID = 'shop_settings';

// ========== SETTINGS ==========

export async function getSettings(): Promise<ShopSettings | null> {
  const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID);
  const settingsSnap = await getDoc(settingsRef);

  if (!settingsSnap.exists()) {
    return null;
  }

  return settingsSnap.data() as ShopSettings;
}

export async function updateSettings(
  settings: Partial<ShopSettings>,
  userId?: string
): Promise<void> {
  const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID);
  const currentSettings = await getDoc(settingsRef);

  if (!currentSettings.exists()) {
    // Si les paramètres n'existent pas, les créer avec les valeurs par défaut
    await initializeDefaultSettings();
  }

  await updateDoc(settingsRef, {
    ...settings,
    updatedAt: Timestamp.now(),
    updatedBy: userId,
  });
}

export async function initializeDefaultSettings(): Promise<void> {
  const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID);

  const defaultSettings: ShopSettings = {
    // Informations générales
    shopName: 'Marché du CBD',
    shopDescription: 'Votre boutique en ligne de produits CBD de qualité premium',
    shopEmail: 'contact@marcheducbd.fr',
    shopPhone: '+33 1 23 45 67 89',
    shopAddress: {
      street: '123 Rue de la CBD',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
    },

    // TVA
    taxSettings: {
      enabled: true,
      defaultRate: 20,
      displayPricesWithTax: true,
    },

    // Devise
    currency: {
      code: 'EUR',
      symbol: '€',
      position: 'after',
      decimalSeparator: ',',
      thousandSeparator: ' ',
    },

    // Notifications email
    emailNotifications: {
      orderConfirmation: true,
      orderStatusUpdate: true,
      lowStockAlert: true,
      adminEmail: 'admin@marcheducbd.fr',
      fromEmail: 'noreply@marcheducbd.fr',
      fromName: 'Marché du CBD',
    },

    // Paiement
    payment: {
      stripePublicKey: '',
      stripeSecretKey: '',
      paymentMethods: {
        card: true,
        sepa: false,
        ideal: false,
      },
      testMode: true,
    },

    // Vérification d'âge
    ageVerification: {
      enabled: true,
      minimumAge: 18,
      mode: 'modal',
      message: 'Vous devez avoir au moins 18 ans pour accéder à ce site.',
    },

    // Programme de fidélité
    loyaltyProgram: {
      enabled: true,
      pointsPerEuro: 1,
      euroPerPoint: 0.01,
      welcomeBonus: 50,
      birthdayBonus: 100,
    },

    // Réseaux sociaux
    socialMedia: {
      facebook: '',
      instagram: '',
      twitter: '',
      youtube: '',
      tiktok: '',
    },

    // Informations légales
    legal: {
      siret: '',
      tva: '',
      companyName: 'Marché du CBD SARL',
      legalRepresentative: '',
    },

    // SEO
    seo: {
      metaTitle: 'Marché du CBD - Produits CBD de qualité premium',
      metaDescription:
        'Découvrez notre sélection de produits CBD de qualité : fleurs, huiles, résines, infusions et cosmétiques. Livraison rapide et discrète.',
      metaKeywords: [
        'CBD',
        'fleurs CBD',
        'huiles CBD',
        'résines CBD',
        'cannabidiol',
        'cannabis légal',
        'bien-être',
      ],
      googleAnalyticsId: '',
      facebookPixelId: '',
    },

    // Maintenance
    maintenance: {
      enabled: false,
      message: 'Le site est actuellement en maintenance. Nous revenons bientôt !',
      allowedIPs: [],
    },

    // Stock
    stock: {
      trackInventory: true,
      allowBackorders: false,
      lowStockThreshold: 5,
      showStockQuantity: true,
    },

    updatedAt: Timestamp.now(),
  };

  await setDoc(settingsRef, defaultSettings);
}

// ========== HELPERS ==========

export function formatPrice(price: number, settings?: ShopSettings): string {
  const currency = settings?.currency || {
    code: 'EUR',
    symbol: '€',
    position: 'after',
    decimalSeparator: ',',
    thousandSeparator: ' ',
  };

  // Formater le nombre
  const parts = price.toFixed(2).split('.');
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, currency.thousandSeparator);
  const decimalPart = parts[1];

  const formattedNumber = `${integerPart}${currency.decimalSeparator}${decimalPart}`;

  // Ajouter le symbole
  if (currency.position === 'before') {
    return `${currency.symbol}${formattedNumber}`;
  } else {
    return `${formattedNumber} ${currency.symbol}`;
  }
}

export function calculatePriceWithTax(price: number, settings?: ShopSettings): number {
  if (!settings?.taxSettings.enabled) {
    return price;
  }

  const taxRate = settings.taxSettings.defaultRate / 100;
  return price * (1 + taxRate);
}

export function calculatePriceWithoutTax(priceWithTax: number, settings?: ShopSettings): number {
  if (!settings?.taxSettings.enabled) {
    return priceWithTax;
  }

  const taxRate = settings.taxSettings.defaultRate / 100;
  return priceWithTax / (1 + taxRate);
}

export function getTaxAmount(price: number, settings?: ShopSettings): number {
  if (!settings?.taxSettings.enabled) {
    return 0;
  }

  const taxRate = settings.taxSettings.defaultRate / 100;
  return price * taxRate;
}

export function getDisplayPrice(price: number, settings?: ShopSettings): number {
  if (!settings) {
    return price;
  }

  if (settings.taxSettings.displayPricesWithTax) {
    return calculatePriceWithTax(price, settings);
  } else {
    return price;
  }
}

export function isMaintenanceMode(settings?: ShopSettings, userIP?: string): boolean {
  if (!settings?.maintenance.enabled) {
    return false;
  }

  // Vérifier si l'IP est dans la liste des IPs autorisées
  if (userIP && settings.maintenance.allowedIPs.includes(userIP)) {
    return false;
  }

  return true;
}

export async function toggleMaintenanceMode(enabled: boolean, userId?: string): Promise<void> {
  await updateSettings(
    {
      maintenance: {
        enabled,
        message:
          'Le site est actuellement en maintenance. Nous revenons bientôt !',
        allowedIPs: [],
      },
    },
    userId
  );
}

export async function updatePaymentKeys(
  publicKey: string,
  secretKey: string,
  testMode: boolean,
  userId?: string
): Promise<void> {
  await updateSettings(
    {
      payment: {
        stripePublicKey: publicKey,
        stripeSecretKey: secretKey,
        paymentMethods: {
          card: true,
          sepa: false,
          ideal: false,
        },
        testMode,
      },
    },
    userId
  );
}

export async function updateLoyaltySettings(
  pointsPerEuro: number,
  euroPerPoint: number,
  welcomeBonus: number,
  birthdayBonus: number,
  enabled: boolean,
  userId?: string
): Promise<void> {
  await updateSettings(
    {
      loyaltyProgram: {
        enabled,
        pointsPerEuro,
        euroPerPoint,
        welcomeBonus,
        birthdayBonus,
      },
    },
    userId
  );
}

// ========== VALIDATION ==========

export function validateSettings(settings: Partial<ShopSettings>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Vérifier les informations de base
  if (settings.shopName && settings.shopName.trim().length < 3) {
    errors.push('Le nom de la boutique doit contenir au moins 3 caractères');
  }

  if (settings.shopEmail && !isValidEmail(settings.shopEmail)) {
    errors.push('L\'email de la boutique n\'est pas valide');
  }

  // Vérifier le taux de TVA
  if (settings.taxSettings?.defaultRate !== undefined) {
    if (settings.taxSettings.defaultRate < 0 || settings.taxSettings.defaultRate > 100) {
      errors.push('Le taux de TVA doit être entre 0 et 100');
    }
  }

  // Vérifier le programme de fidélité
  if (settings.loyaltyProgram) {
    if (settings.loyaltyProgram.pointsPerEuro < 0) {
      errors.push('Les points par euro doivent être positifs');
    }
    if (settings.loyaltyProgram.euroPerPoint < 0) {
      errors.push('La valeur en euros par point doit être positive');
    }
  }

  // Vérifier l'âge minimum
  if (settings.ageVerification?.minimumAge !== undefined) {
    if (settings.ageVerification.minimumAge < 0 || settings.ageVerification.minimumAge > 99) {
      errors.push('L\'âge minimum doit être entre 0 et 99');
    }
  }

  // Vérifier le seuil de stock faible
  if (settings.stock?.lowStockThreshold !== undefined) {
    if (settings.stock.lowStockThreshold < 0) {
      errors.push('Le seuil de stock faible doit être positif');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
