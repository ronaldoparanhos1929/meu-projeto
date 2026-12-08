import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  getPublishedCatalogData,
  localStaticCatalogRepository,
} from '../services/catalogService';
import type {
  Art,
  Banner,
  CatalogData,
  Category,
  Product,
  SiteSettings,
} from '../types/catalog';

interface CatalogContextValue {
  data: CatalogData;
  hasLocalDraft: boolean;
  demoCounts: { products: number; arts: number; banners: number; total: number };
  updateProducts: (updater: (prev: Product[]) => Product[]) => void;
  updateArts: (updater: (prev: Art[]) => Art[]) => void;
  updateCategories: (updater: (prev: Category[]) => Category[]) => void;
  updateBanners: (updater: (prev: Banner[]) => Banner[]) => void;
  updateSettings: (next: SiteSettings) => void;
  clearDemoItems: () => void;
  resetToPublished: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CatalogData>(() => localStaticCatalogRepository.loadInitial());
  const [hasLocalDraft, setHasLocalDraft] = useState<boolean>(() =>
    localStaticCatalogRepository.hasLocalDraft()
  );

  const persist = useCallback((next: CatalogData) => {
    setData(next);
    localStaticCatalogRepository.saveDraft(next);
    setHasLocalDraft(true);
  }, []);

  const updateProducts = useCallback(
    (updater: (prev: Product[]) => Product[]) => {
      setData((prev) => {
        const next = { ...prev, products: updater(prev.products) };
        localStaticCatalogRepository.saveDraft(next);
        setHasLocalDraft(true);
        return next;
      });
    },
    []
  );

  const updateArts = useCallback((updater: (prev: Art[]) => Art[]) => {
    setData((prev) => {
      const next = { ...prev, arts: updater(prev.arts) };
      localStaticCatalogRepository.saveDraft(next);
      setHasLocalDraft(true);
      return next;
    });
  }, []);

  const updateCategories = useCallback((updater: (prev: Category[]) => Category[]) => {
    setData((prev) => {
      const next = { ...prev, categories: updater(prev.categories) };
      localStaticCatalogRepository.saveDraft(next);
      setHasLocalDraft(true);
      return next;
    });
  }, []);

  const updateBanners = useCallback((updater: (prev: Banner[]) => Banner[]) => {
    setData((prev) => {
      const next = { ...prev, banners: updater(prev.banners) };
      localStaticCatalogRepository.saveDraft(next);
      setHasLocalDraft(true);
      return next;
    });
  }, []);

  const updateSettings = useCallback(
    (nextSettings: SiteSettings) => {
      persist({ ...data, settings: nextSettings });
    },
    [data, persist]
  );

  const clearDemoItems = useCallback(() => {
    setData((prev) => {
      const next: CatalogData = {
        ...prev,
        products: prev.products.filter((p) => !p.isDemo),
        arts: prev.arts.filter((a) => !a.isDemo),
        banners: prev.banners.filter((b) => !b.isDemo),
        settings: { ...prev.settings, showDemoNotice: false },
      };
      localStaticCatalogRepository.saveDraft(next);
      setHasLocalDraft(true);
      return next;
    });
  }, []);

  const resetToPublished = useCallback(() => {
    const published = localStaticCatalogRepository.clearLocalDraft();
    setData(published);
    setHasLocalDraft(false);
  }, []);

  const demoCounts = useMemo(() => {
    const products = data.products.filter((p) => p.isDemo).length;
    const arts = data.arts.filter((a) => a.isDemo).length;
    const banners = data.banners.filter((b) => b.isDemo).length;
    return { products, arts, banners, total: products + arts + banners };
  }, [data.arts, data.banners, data.products]);

  const value = useMemo<CatalogContextValue>(
    () => ({
      data,
      hasLocalDraft,
      demoCounts,
      updateProducts,
      updateArts,
      updateCategories,
      updateBanners,
      updateSettings,
      clearDemoItems,
      resetToPublished,
    }),
    [
      data,
      hasLocalDraft,
      demoCounts,
      updateProducts,
      updateArts,
      updateCategories,
      updateBanners,
      updateSettings,
      clearDemoItems,
      resetToPublished,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog deve ser usado dentro de CatalogProvider.');
  }
  return ctx;
}

export { getPublishedCatalogData };
