/**
 * Single source of truth for all owner-editable Pawhaven store values.
 * Nothing else in the codebase hard-codes contact details, delivery windows,
 * return rules, or the canonical domain.
 *
 * Replace every value marked [OWNER TO CONFIRM] before launching live orders.
 */

export type CountryCode = 'UK' | 'USA';
export type CurrencyCode = 'GBP' | 'USD';

export interface CountryShippingConfig {
  code: CountryCode;
  label: string;
  shortLabel: string;
  currency: CurrencyCode;
  currencySymbol: string;
  locale: string;
  deliveryMinBusinessDays: number;
  deliveryMaxBusinessDays: number;
  deliveryRangeLabel: string;
  customsNote: string;
  shippingPlaceholder: number;
  freeShippingThresholdPlaceholder: number;
}

export const SITE_CONFIG = {
  /** Canonical public URL used for canonicals, sitemap.xml, robots.txt, and JSON-LD */
  SITE_URL: 'https://pawhaven.pages.dev',

  /** Brand and legal entity details */
  businessName: 'Pawhaven',
  legalName: 'Pawhaven Pet Goods Ltd [OWNER TO CONFIRM]',
  registrationNumber: 'Registration number pending [OWNER TO CONFIRM]',

  /** Customer support contact details */
  supportEmail: 'support@pawhaven.example [OWNER TO CONFIRM]',
  contactFormEmailTarget: 'support@pawhaven.example',
  phone: '+44 0000 000000 [OWNER TO CONFIRM]',
  businessAddress: 'Street address, City, Postal code, Country [OWNER TO CONFIRM]',
  supportHours: 'Monday to Friday, 9:00–17:00 GMT/EST [OWNER TO CONFIRM]',
  responseTime: 'Within 1–2 business days [OWNER TO CONFIRM]',

  /** Social handles (leave empty until live accounts exist) */
  socialProfiles: [] as string[],

  /** Fulfilment and processing rules */
  processingTime: '2–4 business days [OWNER TO CONFIRM]',
  processingMinBusinessDays: 2,
  processingMaxBusinessDays: 4,
  fulfilmentSummary:
    'Orders ship from our partner warehouses overseas. Please allow processing time plus transit time for your destination.',

  /** Returns & refunds policy */
  returnWindowDays: 30,
  returnConditionRule:
    'Unused, unwashed items in their original condition and packaging within 30 days of delivery. Items showing heavy wear, pet hair, or food residue cannot be accepted unless faulty on arrival.',
  returnShippingRule:
    'Customers cover return shipping for change-of-mind returns. If an item arrives damaged, defective, or incorrect, Pawhaven covers replacement or return shipping [OWNER TO CONFIRM].',
  refundTiming:
    'Approved refunds are issued to the original payment method within 5–10 business days after we receive and inspect the return [OWNER TO CONFIRM].',

  /** Payment readiness */
  paymentStatus: 'coming_soon' as const,
  paymentProviderPlanned: 'Safepay',
  paymentNotice: 'Online payment coming soon',

  /** Placeholder & review flags shown transparently on the storefront */
  pricingNotice: 'Placeholder prices shown until final catalogue pricing is confirmed.',
  imageryNotice: 'Placeholder studio image until final product photography is uploaded.',
  guidesDraftNotice: 'Draft for owner review',

  /** Policy and content update date */
  lastUpdated: '2026-12-24',

  /** Country & currency settings (UK & USA only) */
  defaultCountry: 'USA' as CountryCode,
  countries: {
    USA: {
      code: 'USA',
      label: 'United States',
      shortLabel: 'USA',
      currency: 'USD',
      currencySymbol: '$',
      locale: 'en-US',
      deliveryMinBusinessDays: 12,
      deliveryMaxBusinessDays: 20,
      deliveryRangeLabel: '12–20 business days [OWNER TO CONFIRM]',
      customsNote:
        'US import duties or state sales/use taxes may apply depending on destination state and customs rules.',
      shippingPlaceholder: 6,
      freeShippingThresholdPlaceholder: 65,
    },
    UK: {
      code: 'UK',
      label: 'United Kingdom',
      shortLabel: 'UK',
      currency: 'GBP',
      currencySymbol: '£',
      locale: 'en-GB',
      deliveryMinBusinessDays: 12,
      deliveryMaxBusinessDays: 20,
      deliveryRangeLabel: '12–20 business days [OWNER TO CONFIRM]',
      customsNote:
        'UK VAT or import duties may apply on delivery depending on parcel value and HMRC rules.',
      shippingPlaceholder: 5,
      freeShippingThresholdPlaceholder: 55,
    },
  } as Record<CountryCode, CountryShippingConfig>,

  /** Privacy & cookie policy metadata */
  dataControllerName: 'Pawhaven Pet Goods Ltd [OWNER TO CONFIRM]',
  privacyEmail: 'privacy@pawhaven.example [OWNER TO CONFIRM]',
  ukGdprNotice:
    'If you are in the United Kingdom or European Economic Area, you have the right to access, correct, erase, restrict, or request portability of your personal data, and to object to certain processing under UK GDPR and EU GDPR.',
  cookieSummary:
    'We use essential browser storage only (shopping cart contents and selected country/currency). We do not use advertising cookies, cross-site trackers, or third-party analytics.',
} as const;

export const COUNTRY_LIST: CountryShippingConfig[] = [
  SITE_CONFIG.countries.USA,
  SITE_CONFIG.countries.UK,
];

function stripOwnerTag(value: string): string {
  return value.replace(/\s*\[OWNER TO CONFIRM\]/g, '').trim();
}

export function formatDeliveryEstimateLine(country: CountryCode): string {
  const cfg = SITE_CONFIG.countries[country] ?? SITE_CONFIG.countries[SITE_CONFIG.defaultCountry];
  const processing = stripOwnerTag(SITE_CONFIG.processingTime);
  const transit = stripOwnerTag(cfg.deliveryRangeLabel);
  return `${processing} processing + ${transit} transit (placeholder estimate)`;
}
