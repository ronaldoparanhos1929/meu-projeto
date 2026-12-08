import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { QuoteItem } from '../types/catalog';

const QUOTE_STORAGE_KEY = 'paranhos_quote_list_v1';

interface QuoteContextValue {
  items: QuoteItem[];
  totalCount: number;
  addItem: (item: Omit<QuoteItem, 'id'>) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearItems: () => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

function loadInitialQuote(): QuoteItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(QUOTE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>(loadInitialQuote);

  const persist = useCallback((next: QuoteItem[]) => {
    setItems(next);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(next));
    }
  }, []);

  const addItem = useCallback(
    (incoming: Omit<QuoteItem, 'id'>) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (it) =>
            it.productId === incoming.productId &&
            (it.artId || '') === (incoming.artId || '') &&
            (it.selectedColor || '') === (incoming.selectedColor || '')
        );
        let next: QuoteItem[];
        if (existingIndex >= 0) {
          next = prev.map((it, idx) =>
            idx === existingIndex
              ? { ...it, quantity: it.quantity + Math.max(1, incoming.quantity) }
              : it
          );
        } else {
          const newItem: QuoteItem = {
            ...incoming,
            id: `qt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            quantity: Math.max(1, incoming.quantity),
          };
          next = [...prev, newItem];
        }
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(next));
        }
        return next;
      });
    },
    []
  );

  const updateQuantity = useCallback(
    (id: string, quantity: number) => {
      const safeQty = Math.max(1, quantity);
      persist(items.map((it) => (it.id === id ? { ...it, quantity: safeQty } : it)));
    },
    [items, persist]
  );

  const removeItem = useCallback(
    (id: string) => {
      persist(items.filter((it) => it.id !== id));
    },
    [items, persist]
  );

  const clearItems = useCallback(() => {
    persist([]);
  }, [persist]);

  const totalCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const value = useMemo<QuoteContextValue>(
    () => ({
      items,
      totalCount,
      addItem,
      updateQuantity,
      removeItem,
      clearItems,
    }),
    [items, totalCount, addItem, updateQuantity, removeItem, clearItems]
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote deve ser usado dentro de QuoteProvider.');
  return ctx;
}
