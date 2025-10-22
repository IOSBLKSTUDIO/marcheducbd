export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string; // Slug de la catégorie (référence dynamique Firestore)
  image: string;
  stock: number;
  thcContent: number; // Doit être < 0.3% (légal en France)
  cbdContent: number;
  rating?: number;
  reviews?: number;
  featured?: boolean;
}

/**
 * @deprecated Utiliser les catégories dynamiques depuis Firestore
 * Les catégories sont maintenant gérées via /admin/categories
 */
export type ProductCategory =
  | 'huiles'
  | 'fleurs'
  | 'cosmetiques'
  | 'infusions'
  | 'resines'
  | 'alimentaire'
  | 'vapotage'
  | 'e-liquides'
  | 'accessoires';

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryMethod = 'home' | 'relay' | 'express';

export interface Order {
  id: string;
  userId?: string; // ID de l'utilisateur (optionnel pour les commandes invité)
  items: CartItem[];
  total: number;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  deliveryMethod: DeliveryMethod;
  trackingNumber?: string;
  trackingUrl?: string;
  statusHistory?: OrderStatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ShippingAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  // Pour point relais
  relayPointName?: string;
  relayPointId?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'customer' | 'admin';
  createdAt: Date;
  orders?: Order[];
}

export interface UserProfile {
  uid: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string; // Deprecated - utiliser firstName/lastName
  phone?: string;
  role: 'customer' | 'admin';
  createdAt: Date;
  updatedAt?: Date;
  // Système de fidélité
  loyaltyPoints?: number;
  loyaltyTier?: LoyaltyTier;
  totalPointsEarned?: number; // Total historique pour déterminer le niveau
  // Préférences utilisateur
  preferences?: {
    emailNewsletter?: boolean;
    emailPromotions?: boolean;
    emailNewProducts?: boolean;
    smsNotifications?: boolean;
  };
}

// Système de fidélité
export type LoyaltyTier = 'nouveau' | 'bronze' | 'silver' | 'gold' | 'platinum';

export interface LoyaltyTransaction {
  id?: string;
  userId: string;
  type: 'earn' | 'redeem';
  points: number;
  orderId?: string;
  description: string;
  createdAt: any;
}

export interface LoyaltyTierConfig {
  tier: LoyaltyTier;
  name: string;
  minPoints: number;
  maxPoints: number | null;
  pointsBonus: number; // Pourcentage de bonus sur les points gagnés
  freeShippingThreshold: number; // Montant minimum pour livraison gratuite (0 = toujours gratuit)
  benefits: string[];
  color: string;
  icon: string;
}

// Système de support client
export type SupportTicketStatus = 'new' | 'in_progress' | 'resolved' | 'closed';
export type SupportTicketPriority = 'low' | 'normal' | 'high' | 'urgent';
export type SupportTicketCategory =
  | 'order'
  | 'delivery'
  | 'product'
  | 'payment'
  | 'account'
  | 'other';

export interface SupportAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface SupportMessage {
  id: string;
  from: 'user' | 'admin';
  content: string;
  attachments?: SupportAttachment[];
  createdAt: Date;
}

export interface SupportTicket {
  id: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  orderId?: string;
  category: SupportTicketCategory;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  chatbotPath?: string[]; // Chemin parcouru dans le chatbot
  adminResponse?: string;
  adminNotes?: string;
  awaitingUserResponse?: boolean; // Si true, l'utilisateur peut répondre
  messages?: SupportMessage[]; // Historique de la conversation
  unreadByUser?: boolean; // L'admin a répondu et l'utilisateur n'a pas encore lu
  unreadByAdmin?: boolean; // Nouveau ticket ou message non lu par l'admin
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}
