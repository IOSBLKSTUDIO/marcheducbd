import { FAQ_DATA, FAQItem } from './faq-data';

/**
 * Normalise une chaîne pour la recherche (minuscules, sans accents)
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Recherche dans la FAQ en fonction d'une requête utilisateur
 */
export function searchFAQ(query: string): FAQItem[] {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const normalizedQuery = normalizeString(query);
  const queryWords = normalizedQuery.split(/\s+/);

  // Calculer un score de pertinence pour chaque FAQ
  const scoredResults = FAQ_DATA.map((faq) => {
    let score = 0;

    // Vérifier la question
    const normalizedQuestion = normalizeString(faq.question);
    if (normalizedQuestion.includes(normalizedQuery)) {
      score += 10; // Correspondance exacte de la phrase
    }

    // Vérifier les mots-clés
    const normalizedKeywords = faq.keywords.map((k) => normalizeString(k));
    queryWords.forEach((word) => {
      if (word.length >= 3) {
        // Ignorer les mots trop courts
        // Correspondance exacte dans les mots-clés
        if (normalizedKeywords.some((k) => k === word)) {
          score += 5;
        }
        // Correspondance partielle dans les mots-clés
        else if (normalizedKeywords.some((k) => k.includes(word) || word.includes(k))) {
          score += 3;
        }
        // Correspondance dans la question
        else if (normalizedQuestion.includes(word)) {
          score += 2;
        }
        // Correspondance dans la réponse
        else if (normalizeString(faq.answer).includes(word)) {
          score += 1;
        }
      }
    });

    return { faq, score };
  });

  // Filtrer les résultats avec un score > 0 et trier par score décroissant
  return scoredResults
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5) // Limiter à 5 résultats
    .map((result) => result.faq);
}

/**
 * Récupère les FAQ par catégorie
 */
export function getFAQByCategory(category: string): FAQItem[] {
  return FAQ_DATA.filter((faq) => faq.category === category);
}

/**
 * Récupère toutes les catégories disponibles
 */
export function getAllCategories(): string[] {
  return Array.from(new Set(FAQ_DATA.map((faq) => faq.category)));
}

/**
 * Récupère les FAQ les plus populaires (prédéfinies)
 */
export function getPopularFAQ(): FAQItem[] {
  // IDs des questions les plus fréquentes
  const popularIds = [
    'cbd-legal',
    'shipping-time',
    'loyalty-how',
    'payment-methods',
    'shipping-cost',
  ];

  return FAQ_DATA.filter((faq) => popularIds.includes(faq.id));
}
