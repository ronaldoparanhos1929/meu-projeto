import type { Art, Category, Product } from '../types/catalog';

/**
 * Normaliza texto para busca tolerante a acentos, maiúsculas e pontuação.
 */
export function normalizeText(value: string | undefined | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function tokenizeQuery(query: string): string[] {
  return normalizeText(query)
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

export interface SearchResults {
  products: Product[];
  arts: Art[];
  total: number;
}

export function searchCatalog(
  query: string,
  products: Product[],
  arts: Art[],
  categories: Category[]
): SearchResults {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return { products: [], arts: [], total: 0 };
  }

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const scoreRecord = (haystack: string, title: string, code: string): number => {
    const normTitle = normalizeText(title);
    const normCode = normalizeText(code);
    const normAll = normalizeText(haystack);

    // Todas as palavras precisam aparecer em algum lugar do registro,
    // ou quando houver 2+ tokens (ex: "caneca professora"), pontuar também correspondência parcial forte
    const allMatch = tokens.every((t) => normAll.includes(t));
    const matchedCount = tokens.filter((t) => normAll.includes(t)).length;

    if (!allMatch && matchedCount === 0) return 0;

    let score = matchedCount * 10;
    if (allMatch) score += 30;
    if (tokens.some((t) => normCode === t || normCode.includes(t))) score += 25;
    if (tokens.some((t) => normTitle.includes(t))) score += 15;
    return score;
  };

  const matchedProducts = products
    .filter((p) => p.active)
    .map((p) => {
      const catName = categoryNameById.get(p.categoryId) || '';
      const haystack = [
        p.name,
        p.code,
        catName,
        p.subcategory,
        p.segment,
        p.description,
        ...p.tags,
        ...p.colors.map((c) => c.name),
      ].join(' ');
      return { item: p, score: scoreRecord(haystack, p.name, p.code) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  const matchedArts = arts
    .filter((a) => a.active)
    .map((a) => {
      const catName = categoryNameById.get(a.categoryId) || '';
      const haystack = [
        a.name,
        a.code,
        catName,
        a.subcategory,
        a.description,
        ...a.tags,
      ].join(' ');
      return { item: a, score: scoreRecord(haystack, a.name, a.code) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return {
    products: matchedProducts,
    arts: matchedArts,
    total: matchedProducts.length + matchedArts.length,
  };
}
