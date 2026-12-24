import type { CurrencyCode } from '../config/site';
import type { CartItem } from './types';

export const CART_STORAGE_KEY = 'pawhaven_cart_v1';
export const MAX_ITEM_QTY = 20;

export function makeCartKey(slug: string, variantId: string, bundleSummary?: string): string {
  return bundleSummary ? `${slug}::${variantId}::${bundleSummary}` : `${slug}::${variantId}`;
}

export function addToCart(items: CartItem[], incoming: Omit<CartItem, 'key'>): CartItem[] {
  const qtyToAdd = Math.max(1, Math.min(MAX_ITEM_QTY, Math.floor(incoming.quantity || 1)));
  const key = makeCartKey(incoming.slug, incoming.variantId, incoming.bundleSummary);
  const existingIndex = items.findIndex((item) => item.key === key);

  if (existingIndex === -1) {
    return [...items, { ...incoming, key, quantity: qtyToAdd }];
  }

  return items.map((item, idx) =>
    idx === existingIndex
      ? { ...item, quantity: Math.min(MAX_ITEM_QTY, item.quantity + qtyToAdd) }
      : item
  );
}

export function updateCartQuantity(items: CartItem[], key: string, nextQty: number): CartItem[] {
  const rounded = Math.floor(nextQty);
  if (rounded <= 0) {
    return items.filter((item) => item.key !== key);
  }
  const clamped = Math.min(MAX_ITEM_QTY, rounded);
  return items.map((item) => (item.key === key ? { ...item, quantity: clamped } : item));
}

export function removeFromCart(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => item.key !== key);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotal(items: CartItem[], currency: CurrencyCode): number {
  return items.reduce((sum, item) => sum + (item.prices[currency] ?? 0) * item.quantity, 0);
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem => {
      return (
        item &&
        typeof item === 'object' &&
        typeof item.key === 'string' &&
        typeof item.slug === 'string' &&
        typeof item.name === 'string' &&
        typeof item.variantId === 'string' &&
        typeof item.variantLabel === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0 &&
        item.prices &&
        typeof item.prices.GBP === 'number' &&
        typeof item.prices.USD === 'number'
      );
    });
  } catch {
    return [];
  }
}

export function loadStoredCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveStoredCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}
