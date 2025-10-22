export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'produits' | 'livraison' | 'fidelite' | 'compte' | 'paiement' | 'legal';
  keywords: string[];
}

export const FAQ_DATA: FAQItem[] = [
  // Produits
  {
    id: 'cbd-legal',
    question: 'Le CBD est-il légal en France ?',
    answer: 'Oui, le CBD est légal en France à condition que le taux de THC soit inférieur à 0,3%. Tous nos produits respectent cette réglementation et sont testés en laboratoire.',
    category: 'produits',
    keywords: ['légal', 'loi', 'thc', 'réglementation', 'france', 'autorisé'],
  },
  {
    id: 'cbd-effects',
    question: 'Quels sont les effets du CBD ?',
    answer: 'Le CBD peut aider à la relaxation, au bien-être général et au soulagement de certaines tensions. Nos produits ne sont pas des médicaments. Consultez un professionnel de santé pour toute question médicale.',
    category: 'produits',
    keywords: ['effets', 'bienfaits', 'relaxation', 'bien-être', 'stress', 'anxiété'],
  },
  {
    id: 'cbd-difference',
    question: 'Quelle différence entre huiles, fleurs et résines ?',
    answer: 'Les huiles se consument par voie sublinguale, les fleurs peuvent être infusées ou vaporisées, et les résines sont plus concentrées. Chaque forme a ses avantages selon vos préférences d\'utilisation.',
    category: 'produits',
    keywords: ['huile', 'fleur', 'résine', 'différence', 'forme', 'utilisation'],
  },
  {
    id: 'product-quality',
    question: 'Comment garantissez-vous la qualité de vos produits ?',
    answer: 'Tous nos produits sont testés en laboratoire indépendant, cultivés en Europe sans pesticides, et nous fournissons des certificats d\'analyse pour chaque lot.',
    category: 'produits',
    keywords: ['qualité', 'laboratoire', 'test', 'certificat', 'bio', 'pesticides'],
  },

  // Livraison
  {
    id: 'shipping-time',
    question: 'Quels sont les délais de livraison ?',
    answer: 'Nous expédions sous 24-48h. La livraison prend généralement 2-3 jours ouvrés en France métropolitaine.',
    category: 'livraison',
    keywords: ['délai', 'livraison', 'expédition', 'temps', 'combien', 'jours'],
  },
  {
    id: 'shipping-cost',
    question: 'Quels sont les frais de livraison ?',
    answer: 'Les frais de livraison sont de 5,90€. La livraison est gratuite dès 50€ d\'achat (variable selon votre niveau de fidélité : 40€ pour Argent, 30€ pour Or, toujours gratuite pour Platine).',
    category: 'livraison',
    keywords: ['frais', 'prix', 'livraison', 'gratuit', 'coût'],
  },
  {
    id: 'shipping-tracking',
    question: 'Puis-je suivre ma commande ?',
    answer: 'Oui, vous recevrez un numéro de suivi par email dès l\'expédition de votre colis. Vous pouvez aussi consulter vos commandes dans votre compte.',
    category: 'livraison',
    keywords: ['suivi', 'tracking', 'commande', 'colis', 'suivre'],
  },
  {
    id: 'shipping-discrete',
    question: 'L\'emballage est-il discret ?',
    answer: 'Oui, nous utilisons un emballage neutre sans mention du contenu pour respecter votre vie privée.',
    category: 'livraison',
    keywords: ['discret', 'emballage', 'paquet', 'anonyme', 'vie privée'],
  },

  // Fidélité
  {
    id: 'loyalty-how',
    question: 'Comment fonctionne le programme de fidélité ?',
    answer: 'Vous gagnez 1 point par euro dépensé, avec des bonus selon votre niveau (jusqu\'à +30% pour Platine). 100 points = 10€ de réduction. Vous recevez 10 points de bienvenue à l\'inscription.',
    category: 'fidelite',
    keywords: ['fidélité', 'points', 'programme', 'gagner', 'comment'],
  },
  {
    id: 'loyalty-tiers',
    question: 'Quels sont les niveaux de fidélité ?',
    answer: '5 niveaux : Nouveau (0-99 pts), Bronze (100-499 pts), Argent (500-1999 pts), Or (2000-4999 pts), Platine (5000+ pts). Chaque niveau offre des avantages exclusifs.',
    category: 'fidelite',
    keywords: ['niveau', 'palier', 'bronze', 'argent', 'or', 'platine', 'nouveau'],
  },
  {
    id: 'loyalty-use',
    question: 'Comment utiliser mes points de fidélité ?',
    answer: 'Vous pouvez convertir vos points en réduction lors du paiement. Minimum 50 points requis. 100 points = 10€ de réduction.',
    category: 'fidelite',
    keywords: ['utiliser', 'convertir', 'réduction', 'points', 'échanger'],
  },
  {
    id: 'loyalty-benefits',
    question: 'Quels sont les avantages des niveaux supérieurs ?',
    answer: 'Bonus de points (jusqu\'à +30%), livraison gratuite progressive, réductions anniversaire, échantillons offerts, accès anticipé aux promotions, support prioritaire, et plus encore.',
    category: 'fidelite',
    keywords: ['avantages', 'bénéfices', 'bonus', 'privilèges', 'niveau'],
  },

  // Compte
  {
    id: 'account-create',
    question: 'Dois-je créer un compte pour commander ?',
    answer: 'Non, vous pouvez commander en tant qu\'invité. Cependant, créer un compte vous permet de suivre vos commandes et de bénéficier du programme de fidélité.',
    category: 'compte',
    keywords: ['compte', 'créer', 'inscription', 'obligatoire', 'invité'],
  },
  {
    id: 'account-forgot-password',
    question: 'J\'ai oublié mon mot de passe, que faire ?',
    answer: 'Sur la page de connexion, cliquez sur "Mot de passe oublié" et suivez les instructions. Vous recevrez un email pour réinitialiser votre mot de passe.',
    category: 'compte',
    keywords: ['mot de passe', 'oublié', 'perdu', 'réinitialiser', 'récupérer'],
  },
  {
    id: 'account-data',
    question: 'Mes données sont-elles sécurisées ?',
    answer: 'Oui, nous utilisons des protocoles de sécurité avancés (SSL/HTTPS) et ne partageons jamais vos données personnelles avec des tiers.',
    category: 'compte',
    keywords: ['sécurité', 'données', 'rgpd', 'confidentialité', 'protection'],
  },

  // Paiement
  {
    id: 'payment-methods',
    question: 'Quels moyens de paiement acceptez-vous ?',
    answer: 'Nous acceptons les cartes bancaires (Visa, Mastercard), PayPal et les virements bancaires.',
    category: 'paiement',
    keywords: ['paiement', 'carte', 'visa', 'mastercard', 'paypal', 'virement'],
  },
  {
    id: 'payment-secure',
    question: 'Le paiement est-il sécurisé ?',
    answer: 'Oui, tous les paiements sont cryptés et sécurisés. Nous utilisons des systèmes de paiement certifiés et ne conservons pas vos données bancaires.',
    category: 'paiement',
    keywords: ['sécurisé', 'sécurité', 'paiement', 'crypté', 'ssl'],
  },
  {
    id: 'payment-invoice',
    question: 'Puis-je obtenir une facture ?',
    answer: 'Oui, une facture est automatiquement envoyée par email après chaque commande. Vous pouvez aussi la télécharger depuis votre compte.',
    category: 'paiement',
    keywords: ['facture', 'reçu', 'justificatif', 'télécharger'],
  },

  // Légal
  {
    id: 'return-policy',
    question: 'Quelle est votre politique de retour ?',
    answer: 'Vous disposez de 14 jours pour retourner un produit non ouvert. Les frais de retour sont à votre charge sauf en cas de produit défectueux.',
    category: 'legal',
    keywords: ['retour', 'remboursement', 'rétractation', 'échange', 'garantie'],
  },
  {
    id: 'age-limit',
    question: 'Faut-il être majeur pour commander ?',
    answer: 'Oui, nos produits sont réservés aux personnes majeures (18 ans et plus). Une vérification peut être demandée à la livraison.',
    category: 'legal',
    keywords: ['âge', 'majeur', '18 ans', 'mineur', 'restriction'],
  },
  {
    id: 'cgv',
    question: 'Où puis-je consulter vos conditions générales de vente ?',
    answer: 'Nos CGV sont disponibles ici : <a href="/cgv">Conditions Générales de Vente</a>. Vous y trouverez toutes les informations sur les prix, livraisons, paiements et retours.',
    category: 'legal',
    keywords: ['cgv', 'conditions', 'générales', 'vente', 'mentions légales'],
  },
  {
    id: 'mentions-legales',
    question: 'Où trouver vos mentions légales ?',
    answer: 'Nos mentions légales sont disponibles ici : <a href="/mentions-legales">Mentions Légales</a>. Vous y trouverez toutes les informations légales sur notre entreprise.',
    category: 'legal',
    keywords: ['mentions', 'légales', 'informations', 'société', 'contact'],
  },
  {
    id: 'privacy',
    question: 'Comment mes données personnelles sont-elles protégées ?',
    answer: 'Nous respectons strictement le RGPD. Consultez notre <a href="/politique-confidentialite">Politique de confidentialité</a> pour en savoir plus sur la collecte, l\'utilisation et la protection de vos données.',
    category: 'legal',
    keywords: ['données', 'personnelles', 'rgpd', 'protection', 'confidentialité', 'vie privée'],
  },
  {
    id: 'contact-support',
    question: 'Comment contacter le service client ?',
    answer: 'Vous pouvez nous contacter via ce chatbot, par email à contact@marcheducbd.fr, ou consulter votre espace <a href="/compte">Mon compte</a> pour suivre vos commandes.',
    category: 'compte',
    keywords: ['contact', 'service', 'client', 'aide', 'support', 'assistance'],
  },
  {
    id: 'loyalty-page',
    question: 'Où voir mes points de fidélité ?',
    answer: 'Connectez-vous à votre <a href="/compte">compte</a> et rendez-vous dans l\'onglet "Fidélité" pour voir vos points, votre niveau et l\'historique de vos transactions.',
    category: 'fidelite',
    keywords: ['voir', 'consulter', 'points', 'fidélité', 'compte', 'espace'],
  },
  {
    id: 'shop',
    question: 'Où puis-je voir tous vos produits ?',
    answer: 'Découvrez tous nos produits CBD sur notre <a href="/produits">boutique en ligne</a>. Vous y trouverez huiles, fleurs, résines, cosmétiques et plus encore.',
    category: 'produits',
    keywords: ['produits', 'boutique', 'acheter', 'shop', 'catalogue'],
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  produits: '🌿 Produits',
  livraison: '📦 Livraison',
  fidelite: '🎁 Fidélité',
  compte: '👤 Compte',
  paiement: '💳 Paiement',
  legal: '⚖️ Légal',
};
