import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SITE_CONFIG, type CountryCode, type CurrencyCode } from '../config/site';
import {
  addToCart as addItem,
  getCartCount,
  getCartSubtotal,
  loadStoredCart,
  removeFromCart as removeItem,
  saveStoredCart,
  updateCartQuantity as updateQty,
} from '../lib/cart';
import {
  getCountryConfig,
  loadStoredCountry,
  saveStoredCountry,
} from '../lib/currency';
import type { CartItem } from '../lib/types';

interface StoreContextValue {
  items: CartItem[];
  cartCount: number;
  country: CountryCode;
  currency: CurrencyCode;
  countryConfig: ReturnType<typeof getCountryConfig>;
  subtotal: number;
  setCountry: (country: CountryCode) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toastMessage: string | null;
  dismissToast: () => void;
  hydrated: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [country, setCountryState] = useState<CountryCode>(SITE_CONFIG.defaultCountry);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state strictly on the client so SSR HTML matches initial render
  useEffect(() => {
    setItems(loadStoredCart());
    setCountryState(loadStoredCountry());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveStoredCart(items);
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveStoredCountry(country);
  }, [country, hydrated]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setCountry = useCallback((next: CountryCode) => {
    setCountryState(next);
  }, []);

  const addToCart = useCallback((incoming: Omit<CartItem, 'key'>) => {
    setItems((prev) => addItem(prev, incoming));
    setToastMessage(`Added ${incoming.name} to your cart`);
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => updateQty(prev, key, quantity));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setItems((prev) => removeItem(prev, key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const countryConfig = useMemo(() => getCountryConfig(country), [country]);
  const currency = countryConfig.currency;
  const cartCount = useMemo(() => getCartCount(items), [items]);
  const subtotal = useMemo(() => getCartSubtotal(items, currency), [items, currency]);

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      cartCount,
      country,
      currency,
      countryConfig,
      subtotal,
      setCountry,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      searchOpen,
      setSearchOpen,
      toastMessage,
      dismissToast,
      hydrated,
    }),
    [
      items,
      cartCount,
      country,
      currency,
      countryConfig,
      subtotal,
      setCountry,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      searchOpen,
      toastMessage,
      dismissToast,
      hydrated,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
