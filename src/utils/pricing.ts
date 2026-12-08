import type { AvailabilityStatus, PriceTier, Product } from '../types/catalog';

export interface PricingSummary {
  hasPrice: boolean;
  hasPromo: boolean;
  originalPrice: number | null;
  currentUnitPrice: number | null;
  discountPercent: number | null;
  formattedOriginal: string | null;
  formattedCurrent: string;
  appliedTier: PriceTier | null;
  totalEstimated: number | null;
  formattedTotal: string | null;
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function calculateDiscountPercent(price: number | null, promoPrice: number | null): number | null {
  if (price == null || promoPrice == null || price <= 0 || promoPrice >= price || promoPrice < 0) {
    return null;
  }
  return Math.round(((price - promoPrice) / price) * 100);
}

export function resolveTierForQuantity(tiers: PriceTier[], quantity: number): PriceTier | null {
  if (!tiers || tiers.length === 0) return null;
  const sorted = [...tiers]
    .filter((t) => t.minQty > 0 && t.unitPrice > 0)
    .sort((a, b) => b.minQty - a.minQty);
  return sorted.find((t) => quantity >= t.minQty) ?? null;
}

export function getProductPricing(product: Product, quantity = 1): PricingSummary {
  const safeQty = Math.max(1, quantity);
  const basePrice = product.price != null && product.price > 0 ? product.price : null;
  const validPromo =
    product.isPromoActive &&
    basePrice != null &&
    product.promoPrice != null &&
    product.promoPrice > 0 &&
    product.promoPrice < basePrice;

  const promoOrBase = validPromo ? product.promoPrice! : basePrice;
  const appliedTier = resolveTierForQuantity(product.priceTiers ?? [], safeQty);

  const effectiveUnit =
    appliedTier && (promoOrBase == null || appliedTier.unitPrice < promoOrBase)
      ? appliedTier.unitPrice
      : promoOrBase;

  if (effectiveUnit == null) {
    return {
      hasPrice: false,
      hasPromo: false,
      originalPrice: null,
      currentUnitPrice: null,
      discountPercent: null,
      formattedOriginal: null,
      formattedCurrent: 'Consulte pelo WhatsApp',
      appliedTier: null,
      totalEstimated: null,
      formattedTotal: null,
    };
  }

  const discountPercent = validPromo ? calculateDiscountPercent(basePrice, product.promoPrice) : null;
  const totalEstimated = effectiveUnit * safeQty;

  return {
    hasPrice: true,
    hasPromo: validPromo,
    originalPrice: validPromo ? basePrice : null,
    currentUnitPrice: effectiveUnit,
    discountPercent,
    formattedOriginal: validPromo && basePrice != null ? formatBRL(basePrice) : null,
    formattedCurrent: formatBRL(effectiveUnit),
    appliedTier,
    totalEstimated,
    formattedTotal: formatBRL(totalEstimated),
  };
}

export function getAvailabilityLabel(status: AvailabilityStatus): {
  label: string;
  tone: 'emerald' | 'amber' | 'slate';
} {
  switch (status) {
    case 'disponivel':
      return { label: 'Disponível', tone: 'emerald' };
    case 'sob_encomenda':
      return { label: 'Sob encomenda', tone: 'amber' };
    case 'indisponivel':
      return { label: 'Indisponível no momento', tone: 'slate' };
  }
}
