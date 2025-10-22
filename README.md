# 🌿 Marché du CBD - E-commerce Platform

Plateforme e-commerce complète pour la vente de produits CBD légaux en France, construite avec Next.js 15, TypeScript, Mantine v7 et React 19.

## ✨ Fonctionnalités

### Front-Office (Vitrine Client)
- 🏠 **Page d'accueil** avec hero section et produits en vedette
- 🛍️ **Catalogue de produits** avec filtres par catégorie et tri
- 📦 **Pages détails produits** avec informations complètes (CBD%, THC%, stock)
- 🛒 **Panier d'achat** avec gestion des quantités
- 💳 **Processus de checkout** avec formulaire de commande
- 📱 **Design responsive** adapté à tous les écrans
- 🎨 **Animations modernes** et transitions fluides

### Back-Office (Administration)
- 📊 **Dashboard** avec statistiques en temps réel
- 📦 **Gestion des produits** (ajout, modification, suppression)
- 📋 **Gestion des commandes** avec suivi des statuts
- 🚚 **Suivi des expéditions**

## 🛠️ Technologies

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **UI Library**: Mantine v7
- **React**: Version 19
- **Styling**: CSS-in-JS avec Emotion
- **Icons**: Tabler Icons
- **State Management**: React Context API

## 🚀 Installation

\`\`\`bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Build pour la production
npm run build

# Démarrer en production
npm start
\`\`\`

## 📁 Structure du projet

\`\`\`
src/
├── app/                    # Pages Next.js (App Router)
│   ├── page.tsx           # Page d'accueil
│   ├── produits/          # Pages produits
│   ├── panier/            # Page panier
│   ├── checkout/          # Page checkout
│   └── admin/             # Back-office
│       ├── page.tsx       # Dashboard
│       ├── produits/      # Gestion produits
│       └── commandes/     # Gestion commandes
├── components/            # Composants réutilisables
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── ProductCard.tsx
│   └── CartDrawer.tsx
├── lib/                   # Utilitaires et contexte
│   ├── theme.ts          # Configuration Mantine
│   ├── CartContext.tsx   # Gestion panier
│   └── mockData.ts       # Données de démonstration
├── types/                 # Types TypeScript
│   └── index.ts
└── styles/               # Styles globaux
    └── globals.css
\`\`\`

## 🎨 Design

Le design utilise un système de couleurs moderne avec :
- **Couleur principale**: Vert CBD (#26b872 - #007842)
- **Couleur secondaire**: Violet (#8057be - #4b2f82)
- **Gradients**: Utilisés pour les sections hero et les cards
- **Animations**: fadeIn, slideIn, scaleIn pour une UX fluide

## 📱 Pages disponibles

### Front-Office
- `/` - Page d'accueil
- `/produits` - Catalogue complet
- `/produits/[id]` - Détail d'un produit
- `/panier` - Panier d'achat
- `/checkout` - Finalisation commande

### Back-Office
- `/admin` - Dashboard
- `/admin/produits` - Gestion des produits
- `/admin/commandes` - Gestion des commandes

## ⚖️ Conformité légale

Tous les produits respectent la législation française :
- Taux de THC < 0,3%
- Produits testés en laboratoire
- Mentions légales conformes
- Avertissements appropriés

## 🔐 Sécurité

- Validation des formulaires avec Mantine Form
- Types TypeScript stricts
- Sanitization des données
- Headers de sécurité Next.js

## 🚀 Prochaines étapes

- [ ] Intégration base de données (Prisma/MongoDB)
- [ ] Authentification utilisateur (NextAuth.js)
- [ ] Paiement en ligne (Stripe/PayPal)
- [ ] Gestion des images (Cloudinary)
- [ ] Email de confirmation
- [ ] Système de reviews
- [ ] Programme de fidélité

## 📄 Licence

Ce projet est privé et réservé à un usage personnel ou commercial selon les termes définis.

## 🤝 Support

Pour toute question ou assistance, contactez l'équipe de développement.

---

**Note**: Ce projet utilise des données de démonstration. Pour une utilisation en production, il faudra intégrer une vraie base de données et un système de paiement sécurisé.
