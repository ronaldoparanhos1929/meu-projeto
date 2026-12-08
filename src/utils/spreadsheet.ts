import * as XLSX from 'xlsx';
import type { Art, AvailabilityStatus, Category, Product } from '../types/catalog';
import { slugify } from './relations';

export type ImportAction = 'create' | 'update' | 'error';

export interface ImportPreviewRow<T> {
  rowNumber: number;
  code: string;
  name: string;
  action: ImportAction;
  errors: string[];
  warnings: string[];
  parsed?: T;
}

export interface ImportPreviewSummary<T> {
  rows: ImportPreviewRow<T>[];
  createCount: number;
  updateCount: number;
  errorCount: number;
}

export interface ImportApplyReport {
  created: number;
  updated: number;
  skipped: number;
}

function parseBooleanPt(val: unknown, defaultValue = false): boolean {
  if (typeof val === 'boolean') return val;
  const norm = String(val ?? '')
    .trim()
    .toLowerCase();
  if (!norm) return defaultValue;
  return ['sim', 's', 'true', '1', 'yes', 'ativo', 'ativa'].includes(norm);
}

function parseNumberPt(val: unknown): number | null {
  if (val === null || val === undefined || String(val).trim() === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  const cleaned = String(val)
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .replace(/\.(?=\d{3}(?:,|$))/g, '')
    .replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseListPt(val: unknown): string[] {
  if (!val) return [];
  return String(val)
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseAvailabilityPt(val: unknown): AvailabilityStatus {
  const norm = String(val ?? '')
    .trim()
    .toLowerCase();
  if (norm.includes('encomenda')) return 'sob_encomenda';
  if (norm.includes('indispon') || norm.includes('esgot')) return 'indisponivel';
  return 'disponivel';
}

function findCategoryIdByNameOrSlug(
  input: string,
  categories: Category[],
  kind: 'product' | 'art'
): string | null {
  const norm = slugify(input);
  if (!norm) return null;
  const match = categories.find(
    (c) => c.kind === kind && (c.id === input || slugify(c.name) === norm || c.slug === norm)
  );
  return match?.id ?? null;
}

function readRowField(row: Record<string, unknown>, keys: string[]): string {
  const rowKeys = Object.keys(row);
  for (const target of keys) {
    const normTarget = slugify(target);
    const foundKey = rowKeys.find((k) => slugify(k) === normTarget);
    if (foundKey !== undefined && row[foundKey] !== undefined && row[foundKey] !== null) {
      return String(row[foundKey]).trim();
    }
  }
  return '';
}

export async function parseSpreadsheetFile(file: File): Promise<Record<string, unknown>[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('A planilha não possui abas válidas.');
  }
  const sheet = workbook.Sheets[firstSheetName];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
}

export function previewProductImport(
  rawRows: Record<string, unknown>[],
  existingProducts: Product[],
  categories: Category[]
): ImportPreviewSummary<Product> {
  const existingByCode = new Map(existingProducts.map((p) => [p.code.trim().toUpperCase(), p]));
  const seenCodesInFile = new Map<string, number>();

  const rows: ImportPreviewRow<Product>[] = rawRows.map((raw, idx) => {
    const rowNumber = idx + 2; // considera cabeçalho na linha 1
    const code = readRowField(raw, ['Código', 'Codigo', 'Code', 'SKU']).toUpperCase();
    const name = readRowField(raw, ['Nome', 'Produto', 'Name']);
    const categoryText = readRowField(raw, ['Categoria', 'Category']);
    const subcategory = readRowField(raw, ['Subcategoria', 'Modelo', 'Subcategory']);
    const description = readRowField(raw, ['Descrição', 'Descricao', 'Description']);
    const priceRaw = readRowField(raw, ['Preço', 'Preco', 'Price']);
    const promoPriceRaw = readRowField(raw, ['Preço promocional', 'Preco promocional', 'PromoPrice']);
    const minQtyRaw = readRowField(raw, ['Quantidade mínima', 'Quantidade minima', 'MinQuantity']);
    const availabilityRaw = readRowField(raw, ['Disponibilidade', 'Availability']);
    const featuredRaw = readRowField(raw, ['Destaque', 'Featured']);
    const promoFlagRaw = readRowField(raw, ['Promoção', 'Promocao', 'Promo']);
    const activeRaw = readRowField(raw, ['Ativo', 'Active']);
    const image = readRowField(raw, ['Imagem principal', 'Imagem', 'Image']);
    const additionalImages = parseListPt(
      readRowField(raw, ['Imagens adicionais', 'Galeria', 'Gallery'])
    );
    const tags = parseListPt(readRowField(raw, ['Tags', 'Palavras-chave']));
    const relatedCodes = parseListPt(
      readRowField(raw, ['Produtos relacionados', 'Relacionados'])
    );

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!code) errors.push('Código obrigatório ausente.');
    if (!name) errors.push('Nome do produto obrigatório ausente.');
    if (!categoryText) errors.push('Categoria obrigatória ausente.');

    if (code) {
      const prevRow = seenCodesInFile.get(code);
      if (prevRow !== undefined) {
        errors.push(`Código duplicado na planilha (já aparece na linha ${prevRow}).`);
      } else {
        seenCodesInFile.set(code, rowNumber);
      }
    }

    const parsedPrice = parseNumberPt(priceRaw);
    if (priceRaw && parsedPrice === null) {
      errors.push(`Preço inválido: "${priceRaw}".`);
    }

    const parsedPromoPrice = parseNumberPt(promoPriceRaw);
    if (promoPriceRaw && parsedPromoPrice === null) {
      errors.push(`Preço promocional inválido: "${promoPriceRaw}".`);
    }

    if (parsedPrice !== null && parsedPromoPrice !== null && parsedPromoPrice >= parsedPrice) {
      warnings.push('Preço promocional é maior ou igual ao preço normal.');
    }

    const catId = findCategoryIdByNameOrSlug(categoryText, categories, 'product');
    if (categoryText && !catId) {
      warnings.push(`Categoria "${categoryText}" não encontrada; será associada ao catálogo geral.`);
    }

    const existing = code ? existingByCode.get(code) : undefined;
    const action: ImportAction = errors.length > 0 ? 'error' : existing ? 'update' : 'create';

    if (errors.length > 0) {
      return { rowNumber, code, name, action, errors, warnings };
    }

    const minQuantity = parseNumberPt(minQtyRaw);
    const isPromoActive = promoFlagRaw
      ? parseBooleanPt(promoFlagRaw, false)
      : Boolean(parsedPromoPrice && parsedPrice && parsedPromoPrice < parsedPrice);

    const mergedGallery = Array.from(
      new Set([image || existing?.image || 'images/demo/prod-caneca-branca.svg', ...additionalImages])
    ).filter(Boolean);

    const product: Product = {
      id: existing?.id ?? `prod-${slugify(code)}-${Date.now().toString(36)}`,
      code,
      slug: existing?.slug ?? (slugify(`${name}-${code}`) || slugify(code)),
      name,
      categoryId: catId ?? existing?.categoryId ?? 'cat-canecas',
      subcategory: subcategory || existing?.subcategory || '',
      segment: existing?.segment ?? 'sublimacao',
      description: description || existing?.description || `${name} personalizado pela Paranhos Personalizados.`,
      features: existing?.features ?? [],
      specifications: existing?.specifications ?? {},
      colors: existing?.colors ?? [],
      price: priceRaw ? parsedPrice : existing?.price ?? null,
      promoPrice: promoPriceRaw ? parsedPromoPrice : existing?.promoPrice ?? null,
      isPromoActive,
      promoText: existing?.promoText ?? '',
      minQuantity: minQuantity !== null ? Math.max(1, Math.round(minQuantity)) : existing?.minQuantity ?? 1,
      priceTiers: existing?.priceTiers ?? [],
      availability: availabilityRaw ? parseAvailabilityPt(availabilityRaw) : existing?.availability ?? 'disponivel',
      image: image || existing?.image || 'images/demo/prod-caneca-branca.svg',
      gallery: mergedGallery,
      acceptsArts: existing?.acceptsArts ?? true,
      compatibleArtIds: existing?.compatibleArtIds ?? [],
      relatedProductIds: relatedCodes.length > 0 ? relatedCodes : existing?.relatedProductIds ?? [],
      tags: tags.length > 0 ? tags : existing?.tags ?? [],
      isFeatured: featuredRaw ? parseBooleanPt(featuredRaw) : existing?.isFeatured ?? false,
      isBestseller: existing?.isBestseller ?? false,
      isNew: existing?.isNew ?? true,
      active: activeRaw ? parseBooleanPt(activeRaw, true) : existing?.active ?? true,
      mockupTemplate: existing?.mockupTemplate,
      isDemo: false,
      updatedAt: new Date().toISOString(),
    };

    return { rowNumber, code, name, action, errors, warnings, parsed: product };
  });

  return {
    rows,
    createCount: rows.filter((r) => r.action === 'create').length,
    updateCount: rows.filter((r) => r.action === 'update').length,
    errorCount: rows.filter((r) => r.action === 'error').length,
  };
}

export function previewArtImport(
  rawRows: Record<string, unknown>[],
  existingArts: Art[],
  categories: Category[],
  products: Product[]
): ImportPreviewSummary<Art> {
  const existingByCode = new Map(existingArts.map((a) => [a.code.trim().toUpperCase(), a]));
  const productIdByCodeOrId = new Map<string, string>();
  products.forEach((p) => {
    productIdByCodeOrId.set(p.code.trim().toUpperCase(), p.id);
    productIdByCodeOrId.set(p.id, p.id);
  });

  const seenCodesInFile = new Map<string, number>();

  const rows: ImportPreviewRow<Art>[] = rawRows.map((raw, idx) => {
    const rowNumber = idx + 2;
    const code = readRowField(raw, ['Código da arte', 'Codigo da arte', 'Código', 'Codigo', 'Code']).toUpperCase();
    const name = readRowField(raw, ['Nome', 'Name']);
    const categoryText = readRowField(raw, ['Categoria', 'Category']);
    const subcategory = readRowField(raw, ['Subcategoria', 'Tema', 'Subcategory']);
    const description = readRowField(raw, ['Descrição', 'Descricao', 'Description']);
    const image = readRowField(raw, ['Imagem', 'Image', 'URL']);
    const tags = parseListPt(readRowField(raw, ['Tags', 'Palavras-chave']));
    const compatibleRefs = parseListPt(
      readRowField(raw, ['Produtos compatíveis', 'Produtos compativeis', 'Produtos'])
    );
    const featuredRaw = readRowField(raw, ['Destaque', 'Featured']);
    const activeRaw = readRowField(raw, ['Ativo', 'Active']);

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!code) errors.push('Código da arte obrigatório ausente.');
    if (!name) errors.push('Nome da arte obrigatório ausente.');
    if (!categoryText) errors.push('Categoria obrigatória ausente.');

    if (code) {
      const prevRow = seenCodesInFile.get(code);
      if (prevRow !== undefined) {
        errors.push(`Código duplicado na planilha (linha ${prevRow}).`);
      } else {
        seenCodesInFile.set(code, rowNumber);
      }
    }

    const catId = findCategoryIdByNameOrSlug(categoryText, categories, 'art');
    if (categoryText && !catId) {
      warnings.push(`Categoria de arte "${categoryText}" não encontrada; será associada a Temas.`);
    }

    const resolvedProductIds = compatibleRefs
      .map((ref) => productIdByCodeOrId.get(ref.toUpperCase()) ?? productIdByCodeOrId.get(ref) ?? ref)
      .filter(Boolean);

    const existing = code ? existingByCode.get(code) : undefined;
    const action: ImportAction = errors.length > 0 ? 'error' : existing ? 'update' : 'create';

    if (errors.length > 0) {
      return { rowNumber, code, name, action, errors, warnings };
    }

    const art: Art = {
      id: existing?.id ?? `art-${slugify(code)}-${Date.now().toString(36)}`,
      code,
      slug: existing?.slug ?? (slugify(`${name}-${code}`) || slugify(code)),
      name,
      categoryId: catId ?? existing?.categoryId ?? 'art-cat-temas',
      subcategory: subcategory || existing?.subcategory || 'Geral',
      description: description || existing?.description || `Arte ${name} pronta para personalização.`,
      image: image || existing?.image || 'images/demo/art-motivacional.svg',
      tags: tags.length > 0 ? tags : existing?.tags ?? [],
      compatibleProductIds:
        resolvedProductIds.length > 0 ? resolvedProductIds : existing?.compatibleProductIds ?? [],
      isFeatured: featuredRaw ? parseBooleanPt(featuredRaw) : existing?.isFeatured ?? false,
      isPopular: existing?.isPopular ?? false,
      active: activeRaw ? parseBooleanPt(activeRaw, true) : existing?.active ?? true,
      isDemo: false,
      updatedAt: new Date().toISOString(),
    };

    return { rowNumber, code, name, action, errors, warnings, parsed: art };
  });

  return {
    rows,
    createCount: rows.filter((r) => r.action === 'create').length,
    updateCount: rows.filter((r) => r.action === 'update').length,
    errorCount: rows.filter((r) => r.action === 'error').length,
  };
}

export function downloadProductsTemplate(format: 'xlsx' | 'csv') {
  const sampleRows = [
    {
      Código: 'CN-101',
      Nome: 'Caneca Branca Exemplo',
      Categoria: 'Canecas',
      Subcategoria: 'Branca tradicional',
      Descrição: 'Caneca cerâmica 325 ml de alto brilho para sublimação.',
      Preço: '35,00',
      'Preço promocional': '29,90',
      'Quantidade mínima': 1,
      Disponibilidade: 'Disponível',
      Destaque: 'Sim',
      Promoção: 'Sim',
      Ativo: 'Sim',
      'Imagem principal': 'https://exemplo.com/minha-caneca.webp',
      'Imagens adicionais': '',
      Tags: 'caneca, branca, presente',
      'Produtos relacionados': 'CN-002; CN-003',
    },
  ];
  exportRowsToFile(sampleRows, `modelo-planilha-produtos.${format}`, format, 'Produtos');
}

export function downloadArtsTemplate(format: 'xlsx' | 'csv') {
  const sampleRows = [
    {
      'Código da arte': 'ART-101',
      Nome: 'Arte Exemplo Dia das Mães',
      Categoria: 'Datas Comemorativas',
      Subcategoria: 'Dia das Mães',
      Descrição: 'Arte floral personalizável com nome.',
      Imagem: 'https://exemplo.com/arte-maes.webp',
      Tags: 'mae, floral, presente',
      'Produtos compatíveis': 'CN-001; CN-004; CN-005',
      Destaque: 'Sim',
      Ativo: 'Sim',
    },
  ];
  exportRowsToFile(sampleRows, `modelo-planilha-artes.${format}`, format, 'Artes');
}

export function exportProductsToSpreadsheet(
  products: Product[],
  categories: Category[],
  format: 'xlsx' | 'csv'
) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const rows = products.map((p) => ({
    Código: p.code,
    Nome: p.name,
    Categoria: catMap.get(p.categoryId) ?? p.categoryId,
    Subcategoria: p.subcategory,
    Descrição: p.description,
    Preço: p.price != null ? p.price.toFixed(2).replace('.', ',') : '',
    'Preço promocional': p.promoPrice != null ? p.promoPrice.toFixed(2).replace('.', ',') : '',
    'Quantidade mínima': p.minQuantity ?? 1,
    Disponibilidade:
      p.availability === 'disponivel'
        ? 'Disponível'
        : p.availability === 'sob_encomenda'
          ? 'Sob encomenda'
          : 'Indisponível',
    Destaque: p.isFeatured ? 'Sim' : 'Não',
    Promoção: p.isPromoActive ? 'Sim' : 'Não',
    Ativo: p.active ? 'Sim' : 'Não',
    'Imagem principal': p.image,
    'Imagens adicionais': p.gallery.filter((g) => g !== p.image).join('; '),
    Tags: p.tags.join('; '),
    'Produtos relacionados': p.relatedProductIds.join('; '),
  }));
  exportRowsToFile(rows, `catalogo-produtos-paranhos.${format}`, format, 'Produtos');
}

export function exportArtsToSpreadsheet(
  arts: Art[],
  categories: Category[],
  products: Product[],
  format: 'xlsx' | 'csv'
) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const prodCodeMap = new Map(products.map((p) => [p.id, p.code]));
  const rows = arts.map((a) => ({
    'Código da arte': a.code,
    Nome: a.name,
    Categoria: catMap.get(a.categoryId) ?? a.categoryId,
    Subcategoria: a.subcategory,
    Descrição: a.description,
    Imagem: a.image,
    Tags: a.tags.join('; '),
    'Produtos compatíveis': a.compatibleProductIds
      .map((id) => prodCodeMap.get(id) ?? id)
      .join('; '),
    Destaque: a.isFeatured ? 'Sim' : 'Não',
    Ativo: a.active ? 'Sim' : 'Não',
  }));
  exportRowsToFile(rows, `catalogo-artes-paranhos.${format}`, format, 'Artes');
}

function exportRowsToFile(
  rows: Record<string, unknown>[],
  filename: string,
  format: 'xlsx' | 'csv',
  sheetName: string
) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(worksheet, { FS: ';' });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    triggerBrowserDownload(blob, filename);
  } else {
    XLSX.writeFile(workbook, filename);
  }
}

export function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
