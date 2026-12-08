import initialArts from '../data/arts.json';
import initialBanners from '../data/banners.json';
import initialCategories from '../data/categories.json';
import initialProducts from '../data/products.json';
import initialSettings from '../data/settings.json';
import type {
  Art,
  Banner,
  CatalogData,
  Category,
  Product,
  SiteSettings,
} from '../types/catalog';
import { triggerBrowserDownload } from '../utils/download';

const STORAGE_KEY = 'paranhos_vitrine_draft_v1';

/**
 * Interface de repositório preparada para evolução:
 * Fase 1 (atual): JSON estático versionado + rascunho local no navegador para administração e exportação.
 * Fase 2 (futura): substituir a implementação por chamadas HTTP/REST ou GraphQL ao backend/banco de dados.
 */
export interface CatalogRepository {
  loadInitial(): CatalogData;
  saveDraft(data: CatalogData): void;
  hasLocalDraft(): boolean;
  clearLocalDraft(): CatalogData;
}

export function getPublishedCatalogData(): CatalogData {
  return {
    products: initialProducts as Product[],
    arts: initialArts as Art[],
    categories: initialCategories as Category[],
    banners: initialBanners as Banner[],
    settings: initialSettings as SiteSettings,
  };
}

function getSafeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export const localStaticCatalogRepository: CatalogRepository = {
  loadInitial(): CatalogData {
    const published = getPublishedCatalogData();
    const storage = getSafeStorage();
    if (!storage) return published;

    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return published;
      const parsed = JSON.parse(raw) as Partial<CatalogData>;
      return {
        products: Array.isArray(parsed.products) ? parsed.products : published.products,
        arts: Array.isArray(parsed.arts) ? parsed.arts : published.arts,
        categories: Array.isArray(parsed.categories) ? parsed.categories : published.categories,
        banners: Array.isArray(parsed.banners) ? parsed.banners : published.banners,
        settings: parsed.settings ? { ...published.settings, ...parsed.settings } : published.settings,
      };
    } catch {
      return published;
    }
  },

  saveDraft(data: CatalogData): void {
    const storage = getSafeStorage();
    if (!storage) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  hasLocalDraft(): boolean {
    const storage = getSafeStorage();
    if (!storage) return false;
    return storage.getItem(STORAGE_KEY) !== null;
  },

  clearLocalDraft(): CatalogData {
    const storage = getSafeStorage();
    if (storage) {
      storage.removeItem(STORAGE_KEY);
    }
    return getPublishedCatalogData();
  },
};

export function downloadSingleJsonFile(filename: string, data: unknown) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  triggerBrowserDownload(blob, filename);
}

export async function downloadCatalogPublishBundle(data: CatalogData): Promise<void> {
  // Carrega o JSZip só quando o botão de baixar é clicado (vitrine abre mais rápido)
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const dataFolder = zip.folder('src/data');
  if (!dataFolder) throw new Error('Falha ao gerar pacote de publicação.');

  dataFolder.file('products.json', JSON.stringify(data.products, null, 2));
  dataFolder.file('arts.json', JSON.stringify(data.arts, null, 2));
  dataFolder.file('categories.json', JSON.stringify(data.categories, null, 2));
  dataFolder.file('banners.json', JSON.stringify(data.banners, null, 2));
  dataFolder.file('settings.json', JSON.stringify(data.settings, null, 2));

  zip.file(
    'COMO-ATUALIZAR.txt',
    [
      'PARANHOS PERSONALIZADOS — PACOTE DE ATUALIZAÇÃO DO CATÁLOGO',
      '',
      '1. Extraia os arquivos da pasta src/data/ deste pacote.',
      '2. Substitua os arquivos correspondentes na pasta src/data/ do seu repositório no GitHub.',
      '3. Faça commit e push para a branch main.',
      '4. O GitHub Actions (ou build do Vite) publicará automaticamente o catálogo atualizado.',
    ].join('\n')
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerBrowserDownload(blob, 'paranhos-catalogo-publicacao.zip');
}
