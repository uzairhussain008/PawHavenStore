import { SITE_CONFIG, type CountryCode, type CurrencyCode } from '../config/site';
import type { CartItem } from './types';

/**
 * Replaceable checkout adapter.
 * Calls POST /api/create-checkout (Cloudflare Pages Function stub).
 *
 * Never collects or transmits card numbers, CVVs, or expiry dates.
 * Ready to be swapped for a Safepay hosted checkout redirect URL once
 * merchant credentials and server-side signing are configured.
 */

export interface CheckoutCustomer {
  email: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  region: string;
  postalCode: string;
  country: CountryCode;
  notes?: string;
}

export interface CreateCheckoutRequest {
  currency: CurrencyCode;
  country: CountryCode;
  subtotal: number;
  shipping: number;
  total: number;
  customer: CheckoutCustomer;
  items: Array<{
    slug: string;
    name: string;
    variantId: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    bundleSummary?: string;
  }>;
}

export type CreateCheckoutResult =
  | {
      status: 'redirect';
      provider: string;
      checkoutUrl: string;
      sessionId: string;
    }
  | {
      status: 'coming_soon';
      provider: string;
      message: string;
    }
  | {
      status: 'error';
      message: string;
    };

export function validateCheckoutCustomer(customer: CheckoutCustomer): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!customer.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!customer.addressLine1.trim()) {
    errors.addressLine1 = 'Please enter your street address.';
  }
  if (!customer.city.trim()) {
    errors.city = 'Please enter your city.';
  }
  if (!customer.postalCode.trim()) {
    errors.postalCode = 'Please enter your postal or ZIP code.';
  }
  return errors;
}

export function buildCheckoutPayload(
  items: CartItem[],
  customer: CheckoutCustomer,
  currency: CurrencyCode,
  subtotal: number,
  shipping: number
): CreateCheckoutRequest {
  return {
    currency,
    country: customer.country,
    subtotal,
    shipping,
    total: subtotal + shipping,
    customer,
    items: items.map((item) => ({
      slug: item.slug,
      name: item.name,
      variantId: item.variantId,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPrice: item.prices[currency],
      bundleSummary: item.bundleSummary,
    })),
  };
}

export async function createCheckoutSession(
  payload: CreateCheckoutRequest
): Promise<CreateCheckoutResult> {
  try {
    const response = await fetch('/api/create-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (response.ok && isJson) {
      const data = await response.json();
      if (data && typeof data.checkoutUrl === 'string' && data.checkoutUrl.startsWith('https://')) {
        return {
          status: 'redirect',
          provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
          checkoutUrl: data.checkoutUrl,
          sessionId: String(data.sessionId || ''),
        };
      }
      if (data && data.status === 'coming_soon') {
        return {
          status: 'coming_soon',
          provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
          message:
            typeof data.message === 'string'
              ? data.message
              : `${SITE_CONFIG.paymentNotice}. No order has been placed and no payment was collected.`,
        };
      }
    }

    if (response.status === 501 && isJson) {
      const data = await response.json();
      return {
        status: 'coming_soon',
        provider: String(data.provider || SITE_CONFIG.paymentProviderPlanned),
        message:
          typeof data.message === 'string'
            ? data.message
            : `${SITE_CONFIG.paymentNotice}. No order has been placed and no payment was collected.`,
      };
    }

    // In local Vite preview / static hosting without Pages Functions attached,
    // /api/create-checkout returns 404 HTML or 405. Surface honest coming-soon status.
    if (response.status === 404 || response.status === 405 || !isJson) {
      return {
        status: 'coming_soon',
        provider: SITE_CONFIG.paymentProviderPlanned,
        message: `${SITE_CONFIG.paymentNotice}. Hosted checkout (${SITE_CONFIG.paymentProviderPlanned}) is not connected in this preview, so no order was placed and no payment was collected.`,
      };
    }

    return {
      status: 'error',
      message: 'Unable to reach the checkout service right now. Please try again later.',
    };
  } catch {
    return {
      status: 'coming_soon',
      provider: SITE_CONFIG.paymentProviderPlanned,
      message: `${SITE_CONFIG.paymentNotice}. No order was placed and no payment was collected.`,
    };
  }
}
