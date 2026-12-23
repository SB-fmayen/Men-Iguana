'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAgency } from '@/components/agency/agency-context';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  categoryLabel?: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = 'menu-iguana-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { agencyId } = useAgency();
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydratedStorageKey, setHydratedStorageKey] = useState<string | null>(null);
  const storageKey = `${CART_STORAGE_KEY}-${agencyId}`;

  useEffect(() => {
    setHydratedStorageKey(null);
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      setItems([]);
      setHydratedStorageKey(storageKey);
      return;
    }
    try {
      const parsed = JSON.parse(stored) as CartItem[];
      if (Array.isArray(parsed)) {
        setItems(parsed);
      } else {
        setItems([]);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
      setItems([]);
    }
    setHydratedStorageKey(storageKey);
  }, [storageKey]);

  useEffect(() => {
    if (hydratedStorageKey === storageKey) window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, storageKey, hydratedStorageKey]);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
    setItems((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (!existing) {
        return [...prev, { ...item, quantity: 1 }];
      }
      return prev.map((entry) =>
        entry.id === item.id
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      );
    });
  }, []);

  const increment = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      )
    );
  }, []);

  const decrement = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev
        .map((entry) =>
          entry.id === id
            ? { ...entry, quantity: entry.quantity - 1 }
            : entry
        )
        .filter((entry) => entry.quantity > 0);
      return next;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const clear = useCallback(() => {
    window.localStorage.removeItem(storageKey);
    setItems([]);
  }, [storageKey]);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      addItem,
      increment,
      decrement,
      removeItem,
      clear,
      total,
      itemCount,
    }),
    [items, addItem, increment, decrement, removeItem, clear, total, itemCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
