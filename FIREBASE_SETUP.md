# 🔥 Configuration Firebase - Marché du CBD

Guide complet pour configurer et utiliser Firebase avec votre projet e-commerce CBD.

## 📋 Prérequis

Votre projet Firebase est déjà configuré avec les credentials suivants :
- **Project ID**: `marcheducbd`
- **App ID**: `1:482808556643:web:54d56702ba8115efffdc56`

## 🚀 Étapes d'initialisation

### 1. Configuration Firestore

#### A. Activer Firestore
1. Aller sur [Firebase Console](https://console.firebase.google.com)
2. Sélectionner le projet `marcheducbd`
3. Dans le menu latéral, cliquer sur **Firestore Database**
4. Cliquer sur **Créer une base de données**
5. Choisir le mode **Production** (nous configurerons les règles ensuite)
6. Sélectionner la région : `europe-west1` (Belgique) ou `europe-west9` (Paris)

#### B. Configurer les règles de sécurité Firestore

Dans l'onglet **Règles**, remplacer les règles par défaut par :

\`\`\`javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Collection des produits
    match /products/{productId} {
      // Tout le monde peut lire
      allow read: if true;

      // Seuls les admins authentifiés peuvent écrire
      allow write: if request.auth != null;
    }

    // Collection des commandes
    match /orders/{orderId} {
      // Les utilisateurs peuvent lire leurs propres commandes
      allow read: if request.auth != null &&
                    request.auth.uid == resource.data.customerEmail;

      // Tout le monde peut créer une commande
      allow create: if true;

      // Seuls les admins peuvent modifier/supprimer
      allow update, delete: if request.auth != null;
    }
  }
}
\`\`\`

#### C. Initialiser la base de données avec des produits

1. Démarrer le serveur de développement : \`npm run dev\`
2. Aller sur : http://localhost:3000/admin/init
3. Cliquer sur **"Initialiser la base de données"**
4. Attendre que les 8 produits de démonstration soient ajoutés

### 2. Configuration Authentication

#### A. Activer l'authentification par email/mot de passe

1. Dans Firebase Console, aller dans **Authentication**
2. Cliquer sur **Commencer**
3. Dans l'onglet **Sign-in method**, activer **Email/Password**

#### B. Créer un compte admin

1. Aller dans l'onglet **Users**
2. Cliquer sur **Ajouter un utilisateur**
3. Email : `admin@marcheducbd.fr` (ou votre email)
4. Mot de passe : Choisir un mot de passe sécurisé
5. Cliquer sur **Ajouter un utilisateur**

#### C. Se connecter à l'admin

1. Aller sur : http://localhost:3000/admin/login
2. Utiliser les identifiants créés
3. Vous serez redirigé vers le dashboard admin

### 3. Configuration Firebase Storage (optionnel)

#### A. Activer Storage

1. Dans Firebase Console, aller dans **Storage**
2. Cliquer sur **Commencer**
3. Choisir le mode **Production**
4. Sélectionner la même région que Firestore

#### B. Configurer les règles Storage

\`\`\`javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Images des produits
    match /products/{productId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
\`\`\`

### 4. Configuration Analytics (optionnel)

Analytics est déjà configuré et s'active automatiquement en production.

## 📁 Structure des collections Firestore

### Collection `products`

\`\`\`typescript
{
  id: string (auto-généré),
  name: string,
  description: string,
  price: number,
  category: 'huiles' | 'fleurs' | 'cosmetiques' | 'infusions' | 'resines' | 'vapotage',
  image: string,
  stock: number,
  thcContent: number,  // < 0.3
  cbdContent: number,
  rating?: number,
  reviews?: number,
  featured?: boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
\`\`\`

### Collection `orders`

\`\`\`typescript
{
  id: string (auto-généré),
  items: CartItem[],
  total: number,
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
  customerName: string,
  customerEmail: string,
  shippingAddress: {
    street: string,
    city: string,
    postalCode: string,
    country: string,
    phone: string
  },
  createdAt: Timestamp,
  updatedAt: Timestamp
}
\`\`\`

## 🔧 Utilisation dans le code

### Récupérer des produits

\`\`\`typescript
import { useProducts, useFeaturedProducts } from '@/lib/hooks/useProducts';

// Tous les produits en temps réel
const { products, loading, error } = useProducts();

// Produits en vedette uniquement
const { products: featured, loading } = useFeaturedProducts();
\`\`\`

### Récupérer des commandes

\`\`\`typescript
import { useOrders, useOrdersByStatus } from '@/lib/hooks/useOrders';

// Toutes les commandes
const { orders, loading, error } = useOrders();

// Commandes en attente
const { orders: pending } = useOrdersByStatus('pending');
\`\`\`

### Ajouter un produit

\`\`\`typescript
import { addProduct } from '@/lib/services/products.service';

await addProduct({
  name: 'Huile CBD 10%',
  description: 'Huile de CBD premium',
  price: 39.90,
  category: 'huiles',
  image: '',
  stock: 50,
  thcContent: 0.2,
  cbdContent: 10,
  featured: true
});
\`\`\`

### Créer une commande

\`\`\`typescript
import { createOrder } from '@/lib/services/orders.service';

const orderId = await createOrder({
  items: cartItems,
  total: totalAmount,
  status: 'pending',
  customerName: 'Jean Dupont',
  customerEmail: 'jean@exemple.fr',
  shippingAddress: {
    street: '123 Rue de la Paix',
    city: 'Paris',
    postalCode: '75001',
    country: 'France',
    phone: '0612345678'
  }
});
\`\`\`

## 🔐 Sécurité

### Règles importantes

1. **Ne jamais exposer les clés API secrètes** - Seules les clés publiques sont dans le code
2. **Toujours valider côté serveur** - Les règles Firestore sont la première ligne de défense
3. **Limiter les permissions** - Principe du moindre privilège
4. **Activer App Check** (recommandé en production)

### Variables d'environnement (production)

Pour la production, créer un fichier `.env.local` :

\`\`\`env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDyqz5w0RPKjCBK3hTEyS17V4JJO7knwsI
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=marcheducbd.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=marcheducbd
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=marcheducbd.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=482808556643
NEXT_PUBLIC_FIREBASE_APP_ID=1:482808556643:web:54d56702ba8115efffdc56
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-QCHR785L0M
\`\`\`

## 📊 Monitoring

### Surveiller l'utilisation

1. **Firestore Usage** : Console Firebase > Firestore Database > Usage
2. **Authentication** : Console Firebase > Authentication > Usage
3. **Storage** : Console Firebase > Storage > Usage

### Quotas gratuits

- **Firestore** : 50K lectures/jour, 20K écritures/jour
- **Authentication** : Illimité pour email/password
- **Storage** : 5GB stockage, 1GB/jour téléchargement

## 🚨 Dépannage

### Erreur : "Permission denied"

- Vérifier que les règles Firestore sont correctement configurées
- Vérifier que l'utilisateur est authentifié (pour les opérations admin)

### Erreur : "Firebase not initialized"

- Vérifier que `useProducts` ou `useOrders` est appelé dans un composant client (`'use client'`)
- Vérifier que le projet Firebase existe et est actif

### Les produits ne s'affichent pas

1. Vérifier que la base de données a été initialisée (`/admin/init`)
2. Ouvrir la console du navigateur pour voir les erreurs
3. Vérifier dans Firebase Console que les produits existent

## 📚 Ressources

- [Documentation Firebase](https://firebase.google.com/docs)
- [Documentation Firestore](https://firebase.google.com/docs/firestore)
- [Documentation Next.js avec Firebase](https://firebase.google.com/docs/web/setup)

---

Pour toute question, consulter la documentation ou contacter le support technique.
