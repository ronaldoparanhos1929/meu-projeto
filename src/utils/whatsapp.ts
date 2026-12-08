import type { Art, Product, QuoteItem } from '../types/catalog';
import { getProductPricing } from './pricing';

export const DEFAULT_WHATSAPP_NUMBER = '5571991044482';

export function buildWhatsAppUrl(phone: string | undefined, message: string): string {
  const digits = (phone || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildAbsoluteAppUrl(relativePath: string): string {
  if (typeof window === 'undefined') return relativePath;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const cleanRel = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  return `${window.location.origin}${normalizedBase}${cleanRel}`;
}

export interface ProductQuoteMessageParams {
  companyName?: string;
  product: Product;
  art?: Art | null;
  quantity?: number;
  selectedColor?: string;
  notes?: string;
  link?: string;
}

export function buildProductQuoteMessage({
  companyName = 'Paranhos Personalizados',
  product,
  art,
  quantity = 1,
  selectedColor,
  notes,
  link,
}: ProductQuoteMessageParams): string {
  const safeQty = Math.max(1, quantity);
  const pricing = getProductPricing(product, safeQty);
  const priceText = pricing.hasPrice
    ? pricing.hasPromo && pricing.formattedOriginal
      ? `${pricing.formattedCurrent} (promoção — antes ${pricing.formattedOriginal})`
      : pricing.formattedCurrent
    : 'Consulte pelo WhatsApp';

  const productUrl = link || buildAbsoluteAppUrl(`/produto/${product.slug}`);

  const lines = [
    `Olá! Encontrei este item no catálogo da ${companyName} e gostaria de solicitar um orçamento.`,
    '',
    `Produto: ${product.name}`,
    `Código do produto: ${product.code}`,
  ];

  if (selectedColor) {
    lines.push(`Cor/Variação: ${selectedColor}`);
  }

  if (art) {
    lines.push(`Arte escolhida: ${art.name}`);
    lines.push(`Código da arte: ${art.code}`);
  }

  lines.push(`Preço unitário: ${priceText}`);
  lines.push(`Quantidade: ${safeQty}`);

  if (pricing.formattedTotal && safeQty > 1) {
    lines.push(`Total estimado: ${pricing.formattedTotal}`);
  }

  if (notes?.trim()) {
    lines.push(`Observações: ${notes.trim()}`);
  }

  lines.push(`Link: ${productUrl}`);
  lines.push('');
  lines.push('Poderia me passar mais informações sobre prazo e fechamento do pedido?');

  return lines.join('\n');
}

export function buildArtOnlyQuoteMessage(
  art: Art,
  companyName = 'Paranhos Personalizados',
  link?: string
): string {
  const artUrl = link || buildAbsoluteAppUrl(`/arte/${art.slug}`);
  return [
    `Olá! Gostei de uma arte no catálogo da ${companyName} e gostaria de fazer um orçamento.`,
    '',
    `Arte: ${art.name}`,
    `Código da arte: ${art.code}`,
    `Tema/Categoria: ${art.subcategory}`,
    `Link: ${artUrl}`,
    '',
    'Quais modelos de canecas ou produtos vocês recomendam para essa arte?',
  ].join('\n');
}

export function buildQuoteCartMessage(
  items: QuoteItem[],
  productsMap: Map<string, Product>,
  artsMap: Map<string, Art>,
  companyName = 'Paranhos Personalizados',
  customerNotes?: string
): string {
  const lines = [
    `Olá! Montei uma lista de orçamento na vitrine da ${companyName}:`,
    '',
  ];

  items.forEach((item, idx) => {
    const product = productsMap.get(item.productId);
    if (!product) return;
    const art = item.artId ? artsMap.get(item.artId) : undefined;
    const pricing = getProductPricing(product, item.quantity);
    lines.push(`${idx + 1}. ${product.name} (${product.code})`);
    if (item.selectedColor) lines.push(`   • Cor: ${item.selectedColor}`);
    if (art) lines.push(`   • Arte: ${art.name} (${art.code})`);
    lines.push(`   • Quantidade: ${item.quantity}`);
    lines.push(`   • Preço: ${pricing.formattedCurrent}`);
    if (item.notes?.trim()) lines.push(`   • Obs.: ${item.notes.trim()}`);
  });

  if (customerNotes?.trim()) {
    lines.push('');
    lines.push(`Observações gerais: ${customerNotes.trim()}`);
  }

  lines.push('');
  lines.push('Gostaria de confirmar disponibilidade, valores e prazo de produção!');
  return lines.join('\n');
}
