import type { Art, Product } from '../types/catalog';

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolve artes compatíveis com um produto sem exigir duplicação de cadastro.
 * Uma arte é compatível se:
 * 1) ela listar product.id ou product.code em compatibleProductIds, OU
 * 2) o produto listar art.id ou art.code em compatibleArtIds.
 */
export function getCompatibleArtsForProduct(product: Product, arts: Art[]): Art[] {
  if (!product.acceptsArts) return [];
  const productRefs = new Set([product.id, product.code]);
  const explicitArtRefs = new Set(product.compatibleArtIds ?? []);

  return arts.filter((art) => {
    if (!art.active) return false;
    if (explicitArtRefs.has(art.id) || explicitArtRefs.has(art.code)) return true;
    return (art.compatibleProductIds ?? []).some((ref) => productRefs.has(ref));
  });
}

/**
 * Resolve produtos compatíveis com uma arte (priorizando canecas primeiro).
 */
export function getCompatibleProductsForArt(art: Art, products: Product[]): Product[] {
  const artRefs = new Set([art.id, art.code]);
  const explicitProdRefs = new Set(art.compatibleProductIds ?? []);

  return products
    .filter((product) => {
      if (!product.active || !product.acceptsArts) return false;
      if (explicitProdRefs.has(product.id) || explicitProdRefs.has(product.code)) return true;
      return (product.compatibleArtIds ?? []).some((ref) => artRefs.has(ref));
    })
    .sort((a, b) => {
      const aIsMug = a.categoryId === 'cat-canecas' ? 0 : 1;
      const bIsMug = b.categoryId === 'cat-canecas' ? 0 : 1;
      if (aIsMug !== bIsMug) return aIsMug - bIsMug;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
}

export function getRelatedProducts(product: Product, products: Product[], limit = 4): Product[] {
  const active = products.filter((p) => p.active && p.id !== product.id);
  const explicit = active.filter((p) => product.relatedProductIds.includes(p.id));
  const sameCategory = active.filter(
    (p) => p.categoryId === product.categoryId && !product.relatedProductIds.includes(p.id)
  );
  return [...explicit, ...sameCategory].slice(0, limit);
}
