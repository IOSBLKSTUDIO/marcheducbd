# 👨‍💼 Guide d'administration - Marché du CBD

Guide complet pour gérer votre boutique en ligne depuis l'interface d'administration.

## 🔐 Connexion à l'admin

### URL d'accès
```
http://localhost:3000/admin/login
```

### Identifiants
Utilisez le compte admin créé dans Firebase Authentication :
- Email : `admin@marcheducbd.fr`
- Mot de passe : [Votre mot de passe]

## 📦 Gestion des Produits

### Accéder à la gestion des produits
```
http://localhost:3000/admin/produits
```

### Créer un nouveau produit

1. Cliquer sur **"Ajouter un produit"**
2. Remplir le formulaire :

#### Image du produit
- Cliquer sur la zone d'upload
- Sélectionner une image (JPG, PNG ou WebP)
- Taille maximale : 5 Mo
- L'image sera automatiquement uploadée sur Firebase Storage
- Preview en temps réel

#### Informations générales
- **Nom du produit** : Nom commercial (ex: "Huile CBD 10%")
- **Description** : Description détaillée du produit (min. 10 caractères)
- **Catégorie** : Sélectionner parmi :
  - Huiles
  - Fleurs
  - Cosmétiques
  - Infusions
  - Résines
  - Vapotage

#### Prix et stock
- **Prix (€)** : Prix de vente (ex: 39.90)
- **Stock disponible** : Quantité en stock (ex: 50)
- **Produit en vedette** : Afficher sur la page d'accueil (Oui/Non)

#### Composition CBD/THC
- **Teneur en CBD (%)** : Pourcentage de CBD (0-100%)
- **Teneur en THC (%)** : **IMPORTANT** Doit être < 0.3% (légal en France)

3. Cliquer sur **"Ajouter"**
4. Le produit apparaît immédiatement dans le catalogue

### Modifier un produit

1. Dans le tableau des produits, cliquer sur l'icône **crayon (bleu)**
2. Le formulaire se pré-remplit avec les données existantes
3. Modifier les champs souhaités
4. L'image peut être changée en uploadant une nouvelle
5. Cliquer sur **"Modifier"**
6. Les modifications sont appliquées en temps réel

### Supprimer un produit

1. Dans le tableau des produits, cliquer sur l'icône **poubelle (rouge)**
2. Confirmer la suppression
3. Le produit est supprimé de Firestore
4. ⚠️ **Action irréversible**

### Rechercher un produit

Utiliser la barre de recherche pour filtrer les produits par nom en temps réel.

## 📊 Dashboard

### Accéder au dashboard
```
http://localhost:3000/admin
```

### Statistiques disponibles
- Nombre total de produits
- Stock total disponible
- Prix moyen des produits
- Nombre de commandes en attente
- Produits populaires (en vedette)
- Répartition par catégorie (graphique)

## 📦 Gestion des Commandes

### Accéder aux commandes
```
http://localhost:3000/admin/commandes
```

### Fonctionnalités
- Visualiser toutes les commandes
- Filtrer par statut :
  - En attente
  - En cours
  - Expédiées
  - Livrées
  - Annulées
- Rechercher une commande par N° ou client
- Voir les détails d'une commande
- Mettre à jour le statut

### Statuts de commande

1. **Pending (En attente)** : Nouvelle commande reçue
2. **Processing (En cours)** : Commande en préparation
3. **Shipped (Expédiée)** : Commande envoyée
4. **Delivered (Livrée)** : Commande réceptionnée
5. **Cancelled (Annulée)** : Commande annulée

## 🖼️ Gestion des Images

### Upload d'images

Les images sont stockées sur **Firebase Storage** avec la structure :
```
products/
  └── {productId}/
      └── {timestamp}_{filename}
```

### Bonnes pratiques

1. **Format** : Privilégier WebP ou PNG pour la qualité
2. **Dimensions recommandées** : 800x800 pixels (carré)
3. **Taille** : Optimiser avant upload (< 1 Mo idéalement)
4. **Nommage** : Les fichiers sont renommés automatiquement

### Optimisation des images

Avant l'upload, optimiser vos images avec :
- [TinyPNG](https://tinypng.com/) - Compression PNG/JPG
- [Squoosh](https://squoosh.app/) - Conversion et compression
- Photoshop : "Enregistrer pour le web"

## ⚖️ Conformité Légale

### Taux de THC

⚠️ **CRUCIAL** : En France, le taux de THC doit être **strictement inférieur à 0.3%**

- Le formulaire bloque les valeurs >= 0.3%
- Vérifier systématiquement les analyses de laboratoire
- En cas de doute, mettre 0.2% par sécurité

### Informations obligatoires

Pour chaque produit, s'assurer que :
1. La description mentionne les certificats d'analyse
2. Les allégations santé sont conformes
3. Le taux de THC est clairement indiqué
4. L'origine du produit est précisée

## 🔄 Données en temps réel

L'interface admin utilise **Firestore en temps réel** :

- ✅ Modifications visibles instantanément
- ✅ Plusieurs admins peuvent travailler simultanément
- ✅ Pas besoin de rafraîchir la page
- ✅ Synchronisation automatique

## 🚀 Workflow recommandé

### Ajout d'un nouveau produit

1. **Préparer le produit**
   - Photo professionnelle optimisée
   - Description marketing rédigée
   - Certificats d'analyse vérifiés
   - Stock compté

2. **Créer dans l'admin**
   - Uploader l'image
   - Remplir toutes les informations
   - Vérifier le taux de THC < 0.3%
   - Marquer "en vedette" si promotion

3. **Vérifier sur le site**
   - Aller sur http://localhost:3000/produits
   - Vérifier l'affichage du produit
   - Tester l'ajout au panier

4. **Promouvoir** (optionnel)
   - Mettre en vedette pour la page d'accueil
   - Ajuster le prix si promotion

### Gestion du stock

1. **Stock faible**
   - Badge orange quand stock < 20
   - Badge rouge quand stock = 0

2. **Rupture de stock**
   - Mettre stock à 0
   - Le produit reste visible mais non achetable
   - Mettre à jour quand réapprovisionné

3. **Inventaire**
   - Vérifier régulièrement les stocks
   - Mettre à jour après chaque vente
   - Anticiper les réassorts

## 🛡️ Sécurité

### Bonnes pratiques

1. **Mot de passe**
   - Utiliser un mot de passe fort
   - Ne jamais le partager
   - Le changer régulièrement

2. **Déconnexion**
   - Se déconnecter après utilisation
   - Surtout sur ordinateur partagé

3. **Accès**
   - Limiter le nombre d'admins
   - Chaque admin a son propre compte
   - Tracer les modifications

## 📱 Responsive

L'interface admin s'adapte à tous les écrans :
- 💻 Desktop : Tableau complet
- 📱 Mobile : Menu burger, vue optimisée
- 📲 Tablette : Vue intermédiaire

## 🆘 Dépannage

### L'image ne s'upload pas

1. Vérifier le format (JPG/PNG/WebP uniquement)
2. Vérifier la taille (< 5 Mo)
3. Vérifier Firebase Storage est activé
4. Vérifier les règles de sécurité Storage

### Les modifications ne s'enregistrent pas

1. Vérifier la connexion Internet
2. Vérifier que vous êtes connecté
3. Consulter la console (F12) pour les erreurs
4. Vérifier les règles Firestore

### Les produits n'apparaissent pas

1. Vérifier que Firestore est initialisé (`/admin/init`)
2. Vérifier les règles de lecture Firestore
3. Rafraîchir la page (F5)
4. Vider le cache du navigateur

## 📞 Support

En cas de problème technique :
1. Consulter `FIREBASE_SETUP.md`
2. Vérifier la console du navigateur (F12)
3. Vérifier Firebase Console pour les erreurs
4. Consulter les logs Firestore

---

**Rappel important** : Toutes les données sont stockées dans Firebase (Firestore + Storage). Assurez-vous que ces services sont bien configurés et actifs avant de commencer à utiliser l'admin.
