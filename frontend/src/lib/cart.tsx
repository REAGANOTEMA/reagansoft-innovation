import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Service } from './types';

export interface QuoteBasketItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_min: number;
  price_max: number | null;
  currency: string;
  pricing_type: Service['pricing_type'];
  price_short: string;
  icon: string;
  quantity: number;
}

interface CartContextValue {
  items: QuoteBasketItem[];
  count: number;
  addService: (service: Service) => void;
  removeService: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  clear: () => void;
}

const STORAGE_KEY = 'rsi-quote-basket-v1';
const CartContext = createContext<CartContextValue | null>(null);

function readBasket(): QuoteBasketItem[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item) => item && Number.isInteger(item.id) && item.id > 0 && typeof item.name === 'string')
      .map((item) => ({ ...item, quantity: Math.max(1, Math.min(10, Number(item.quantity) || 1)) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteBasketItem[]>(readBasket);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* Basket remains available for this session. */ }
  }, [items]);

  const addService = useCallback((service: Service) => {
    setItems((current) => {
      const found = current.find((item) => item.id === service.id);
      if (found) return current.map((item) => item.id === service.id ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item);
      return [...current, {
        id: service.id, name: service.name, slug: service.slug, description: service.description,
        price_min: service.price_min, price_max: service.price_max, currency: service.currency,
        pricing_type: service.pricing_type, price_short: service.price_short, icon: service.icon, quantity: 1,
      }];
    });
  }, []);
  const removeService = useCallback((id: number) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const setQuantity = useCallback((id: number, quantity: number) => setItems((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) } : item)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({ items, count: items.reduce((sum, item) => sum + item.quantity, 0), addService, removeService, setQuantity, clear }), [items, addService, removeService, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
