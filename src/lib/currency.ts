import { SITE_CONFIG, type CountryCode, type CurrencyCode } from '../config/site';

export const COUNTRY_STORAGE_KEY = 'pawhaven_country_v1';

export function isValidCountryCode(value: unknown): value is CountryCode {
  return value === 'UK' || value === 'USA';
}

export function getCountryConfig(country: CountryCode) {
  return SITE_CONFIG.countries[country] ?? SITE_CONFIG.countries[SITE_CONFIG.defaultCountry];
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = Number.isInteger(safeAmount)
    ? safeAmount.toLocaleString('en-US')
    : safeAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (currency === 'GBP') return `£${formatted}`;
  return `$${formatted}`;
}

export function calculateShipping(subtotal: number, country: CountryCode): {
  amount: number;
  isFree: boolean;
  remainingForFree: number;
} {
  const cfg = getCountryConfig(country);
  if (subtotal <= 0) {
    return {
      amount: 0,
      isFree: false,
      remainingForFree: cfg.freeShippingThresholdPlaceholder,
    };
  }
  const isFree = subtotal >= cfg.freeShippingThresholdPlaceholder;
  return {
    amount: isFree ? 0 : cfg.shippingPlaceholder,
    isFree,
    remainingForFree: isFree ? 0 : Math.max(0, cfg.freeShippingThresholdPlaceholder - subtotal),
  };
}

export function loadStoredCountry(): CountryCode {
  if (typeof window === 'undefined') return SITE_CONFIG.defaultCountry;
  try {
    const raw = window.localStorage.getItem(COUNTRY_STORAGE_KEY);
    if (isValidCountryCode(raw)) return raw;
  } catch {
    // ignore storage access errors
  }
  return SITE_CONFIG.defaultCountry;
}

export function saveStoredCountry(country: CountryCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COUNTRY_STORAGE_KEY, country);
  } catch {
    // ignore storage access errors
  }
}
