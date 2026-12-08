import { describe, expect, it } from 'vitest';
import artsData from '../data/arts.json';
import categoriesData from '../data/categories.json';
import productsData from '../data/products.json';
import type { Art, Category, Product } from '../types/catalog';
import { calculateDiscountPercent, getProductPricing } from '../utils/pricing';
import { getCompatibleArtsForProduct, getCompatibleProductsForArt } from '../utils/relations';
import { searchCatalog } from '../utils/search';
import { previewArtImport, previewProductImport } from '../utils/spreadsheet';
import { buildProductQuoteMessage, buildWhatsAppUrl } from '../utils/whatsapp';

const products = productsData as Product[];
const arts = artsData as Art[];
const categories = categoriesData as Category[];

describe('Pricing & Promotions', () => {
  it('displays Consulte pelo WhatsApp when product has no price', () => {
    const caneca = products[0];
    const summary = getProductPricing(caneca);
    expect(summary.hasPrice).toBe(false);
    expect(summary.formattedCurrent).toBe('Consulte pelo WhatsApp');
  });

  it('calculates automatic promo discount percentage and tiered pricing', () => {
    const sample: Product = {
      ...products[0],
      price: 35,
      promoPrice: 29.9,
      isPromoActive: true,
      priceTiers: [{ minQty: 10, unitPrice: 25 }],
    };

    expect(calculateDiscountPercent(35, 29.9)).toBe(15);

    const single = getProductPricing(sample, 1);
    expect(single.hasPromo).toBe(true);
    expect(single.currentUnitPrice).toBe(29.9);
    expect(single.discountPercent).toBe(15);

    const bulk = getProductPricing(sample, 12);
    expect(bulk.appliedTier?.minQty).toBe(10);
    expect(bulk.currentUnitPrice).toBe(25);
    expect(bulk.totalEstimated).toBe(300);
  });
});

describe('Bidirectional Art + Product Relationships', () => {
  it('resolves compatible arts from a product (Option A)', () => {
    const canecaPreta = products.find((p) => p.id === 'prod-caneca-preta')!;
    const compatible = getCompatibleArtsForProduct(canecaPreta, arts);
    expect(compatible.length).toBeGreaterThan(0);
    expect(compatible.some((a) => a.id === 'art-gamer-level-up')).toBe(true);
  });

  it('resolves compatible products from an art prioritizing mugs first (Option B)', () => {
    const art = arts.find((a) => a.id === 'art-dia-maes-floral')!;
    const compatible = getCompatibleProductsForArt(art, products);
    expect(compatible.length).toBeGreaterThan(0);
    expect(compatible[0].categoryId).toBe('cat-canecas');
  });
});

describe('Intelligent Search', () => {
  it('finds both mug products and professor arts when searching "caneca professora"', () => {
    const res = searchCatalog('caneca professora', products, arts, categories);
    expect(res.products.length).toBeGreaterThan(0);
    expect(res.arts.some((a) => a.id === 'art-professora-coruja')).toBe(true);
  });

  it('ignores accents when searching "magica" or "fe"', () => {
    const res = searchCatalog('magica', products, arts, categories);
    expect(res.products.some((p) => p.id === 'prod-caneca-magica')).toBe(true);
  });
});

describe('WhatsApp URL & Message Builder', () => {
  it('formats product + art quote link with encoded message to 5571991044482', () => {
    const product = products.find((p) => p.id === 'prod-caneca-preta')!;
    const art = arts.find((a) => a.id === 'art-professora-coruja')!;
    const msg = buildProductQuoteMessage({
      product,
      art,
      quantity: 2,
      selectedColor: 'Preta',
    });
    expect(msg).toContain(product.name);
    expect(msg).toContain(product.code);
    expect(msg).toContain(art.name);
    expect(msg).toContain(art.code);
    expect(msg).toContain('Quantidade: 2');

    const url = buildWhatsAppUrl('5571991044482', msg);
    expect(url.startsWith('https://wa.me/5571991044482?text=')).toBe(true);
  });
});

describe('Spreadsheet Import Validation & Preview', () => {
  it('classifies new products, updates by code, missing required fields, and duplicates', () => {
    const rows = [
      {
        Código: 'CN-001',
        Nome: 'Caneca Branca Atualizada',
        Categoria: 'Canecas',
        Preço: '35,00',
        'Preço promocional': '29,90',
        Promoção: 'Sim',
      },
      {
        Código: 'CN-999',
        Nome: 'Caneca Nova Teste',
        Categoria: 'Canecas',
      },
      {
        Código: 'CN-999',
        Nome: 'Caneca Duplicada',
        Categoria: 'Canecas',
      },
      {
        Código: '',
        Nome: 'Sem Código',
        Categoria: 'Canecas',
      },
    ];

    const summary = previewProductImport(rows, products, categories);
    expect(summary.updateCount).toBe(1);
    expect(summary.createCount).toBe(1);
    expect(summary.errorCount).toBe(2);
    expect(summary.rows[0].parsed?.isPromoActive).toBe(true);
    expect(summary.rows[2].errors[0]).toContain('duplicado');
  });

  it('validates art imports and resolves compatible product codes', () => {
    const rows = [
      {
        'Código da arte': 'ART-900',
        Nome: 'Arte Teste',
        Categoria: 'Temas & Estilos',
        Subcategoria: 'Humor',
        'Produtos compatíveis': 'CN-001; CN-002',
      },
    ];
    const summary = previewArtImport(rows, arts, categories, products);
    expect(summary.createCount).toBe(1);
    expect(summary.rows[0].parsed?.compatibleProductIds).toContain('prod-caneca-branca');
    expect(summary.rows[0].parsed?.compatibleProductIds).toContain('prod-caneca-preta');
  });
});
