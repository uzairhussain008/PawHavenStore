import { SITE_CONFIG } from '../config/site';
import {
  getAllGuides,
  getCollectionBySlug,
  getCollections,
  getGuideBySlug,
  getLiveProductBySlug,
  getLiveProducts,
} from './catalog';

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export interface RouteSeo {
  title: string;
  description: string;
  canonicalPath: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, follow';
  ogType: 'website' | 'article' | 'product';
  ogImage: string;
  breadcrumbs: BreadcrumbEntry[];
  jsonLd: Record<string, unknown>[];
}

const DEFAULT_OG_IMAGE = '/src/assets/images/hero_pawhaven_1798110382542.jpg';

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized === '/' ? `${base}/` : `${base}${normalized.replace(/\/+$/, '')}`;
}

export function normalizePathname(raw: string): string {
  const clean = raw.split('?')[0].split('#')[0] || '/';
  if (clean === '/') return '/';
  return clean.replace(/\/+$/, '') || '/';
}

function clampText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + '…';
}

function organizationSchema(): Record<string, unknown> {
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.businessName,
    url: SITE_CONFIG.SITE_URL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE_CONFIG.contactFormEmailTarget,
      areaServed: ['GB', 'US'],
      availableLanguage: 'English',
    },
  };
  if (SITE_CONFIG.socialProfiles.length > 0) {
    org.sameAs = SITE_CONFIG.socialProfiles;
  }
  return org;
}

function websiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.businessName,
    url: SITE_CONFIG.SITE_URL,
    description:
      'Everyday pet care essentials for homes in the UK and USA with clear sizing and practical guides.',
  };
}

function breadcrumbSchema(items: BreadcrumbEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function faqSchema(faqs: Array<{ question: string; answer: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function getStaticIndexablePaths(): string[] {
  const paths: string[] = [
    '/',
    ...getCollections().map((c) => `/collections/${c.slug}`),
    ...getLiveProducts().map((p) => `/products/${p.slug}`),
    '/guides',
    ...getAllGuides().map((g) => `/guides/${g.slug}`),
    '/shipping-delivery',
    '/returns-refunds',
    '/privacy',
    '/terms',
    '/contact',
    '/about',
    '/faq',
  ];
  return paths;
}

export function getAllPrerenderPaths(): string[] {
  return [
    ...getStaticIndexablePaths(),
    '/cart',
    '/checkout',
    '/order-confirmation',
    '/track-order',
    '/404',
  ];
}

export function getRouteSeo(rawPath: string): RouteSeo {
  const path = normalizePathname(rawPath);
  const homeCrumb: BreadcrumbEntry = { name: 'Home', path: '/' };

  // Home
  if (path === '/') {
    return {
      title: clampText('Pawhaven — Everyday Pet Care Essentials', 59),
      description: clampText(
        'Thoughtful pet care essentials for homes in the UK and USA. Honest delivery windows, 30-day returns, and practical care guides.',
        154
      ),
      canonicalPath: '/',
      canonicalUrl: absoluteUrl('/'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
      breadcrumbs: [homeCrumb],
      jsonLd: [organizationSchema(), websiteSchema()],
    };
  }

  // Collections
  if (path.startsWith('/collections/')) {
    const slug = path.replace('/collections/', '');
    const collection = getCollectionBySlug(slug);
    if (collection) {
      const breadcrumbs = [homeCrumb, { name: collection.name, path: `/collections/${collection.slug}` }];
      return {
        title: clampText(collection.seoTitle, 59),
        description: clampText(collection.seoDescription, 154),
        canonicalPath: `/collections/${collection.slug}`,
        canonicalUrl: absoluteUrl(`/collections/${collection.slug}`),
        robots: 'index, follow',
        ogType: 'website',
        ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
        breadcrumbs,
        jsonLd: [organizationSchema(), breadcrumbSchema(breadcrumbs)],
      };
    }
  }

  // Products (live only!)
  if (path.startsWith('/products/')) {
    const slug = path.replace('/products/', '');
    const product = getLiveProductBySlug(slug);
    if (product) {
      const collection = getCollectionBySlug(product.category);
      const breadcrumbs = [
        homeCrumb,
        ...(collection ? [{ name: collection.name, path: `/collections/${collection.slug}` }] : []),
        { name: product.name, path: `/products/${product.slug}` },
      ];
      const hasInStock = product.variants.some((v) => v.inStock);
      const imageSrc = product.images[0]?.src || DEFAULT_OG_IMAGE;

      const productSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.images.map((img) => absoluteUrl(img.src)),
        sku: product.variants[0]?.sku || product.slug,
        brand: {
          '@type': 'Brand',
          name: SITE_CONFIG.businessName,
        },
        offers: {
          '@type': 'Offer',
          url: absoluteUrl(`/products/${product.slug}`),
          priceCurrency: 'USD',
          price: String(product.prices.USD),
          availability: hasInStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      };

      const jsonLd: Record<string, unknown>[] = [
        organizationSchema(),
        breadcrumbSchema(breadcrumbs),
        productSchema,
      ];
      if (product.faq.length > 0) {
        jsonLd.push(faqSchema(product.faq));
      }

      return {
        title: clampText(product.seoTitle, 59),
        description: clampText(product.seoDescription, 154),
        canonicalPath: `/products/${product.slug}`,
        canonicalUrl: absoluteUrl(`/products/${product.slug}`),
        robots: 'index, follow',
        ogType: 'product',
        ogImage: absoluteUrl(imageSrc),
        breadcrumbs,
        jsonLd,
      };
    }
  }

  // Guides index
  if (path === '/guides') {
    const breadcrumbs = [homeCrumb, { name: 'Guides', path: '/guides' }];
    return {
      title: clampText('Pet Care Guides | Pawhaven', 59),
      description: clampText(
        'Practical, no-filler pet care guides covering safe lick mat use, choosing a dog leash, and travel hydration checklists.',
        154
      ),
      canonicalPath: '/guides',
      canonicalUrl: absoluteUrl('/guides'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
      breadcrumbs,
      jsonLd: [organizationSchema(), breadcrumbSchema(breadcrumbs)],
    };
  }

  // Guide detail
  if (path.startsWith('/guides/')) {
    const slug = path.replace('/guides/', '');
    const guide = getGuideBySlug(slug);
    if (guide) {
      const breadcrumbs = [
        homeCrumb,
        { name: 'Guides', path: '/guides' },
        { name: guide.title, path: `/guides/${guide.slug}` },
      ];
      const articleSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.seoDescription,
        author: {
          '@type': 'Organization',
          name: guide.author,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.businessName,
        },
        datePublished: guide.lastUpdated,
        dateModified: guide.lastUpdated,
        mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
      };
      const jsonLd: Record<string, unknown>[] = [
        organizationSchema(),
        breadcrumbSchema(breadcrumbs),
        articleSchema,
      ];
      if (guide.faq.length > 0) {
        jsonLd.push(faqSchema(guide.faq));
      }
      return {
        title: clampText(guide.seoTitle, 59),
        description: clampText(guide.seoDescription, 154),
        canonicalPath: `/guides/${guide.slug}`,
        canonicalUrl: absoluteUrl(`/guides/${guide.slug}`),
        robots: 'index, follow',
        ogType: 'article',
        ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
        breadcrumbs,
        jsonLd,
      };
    }
  }

  // Static content pages
  const staticPages: Record<
    string,
    { title: string; description: string; crumb: string; robots?: 'index, follow' | 'noindex, follow'; withFaq?: boolean }
  > = {
    '/shipping-delivery': {
      title: 'Shipping & Delivery | Pawhaven',
      description: 'Processing times, delivery ranges for UK and USA, and honest customs duties and VAT notes.',
      crumb: 'Shipping & Delivery',
    },
    '/returns-refunds': {
      title: 'Returns & Refunds | Pawhaven',
      description: '30-day return window from delivery, condition rules, return shipping responsibilities, and refund timelines.',
      crumb: 'Returns & Refunds',
    },
    '/privacy': {
      title: 'Privacy Policy | Pawhaven',
      description: 'How Pawhaven handles essential storage, customer enquiries, and your UK/EU GDPR privacy rights.',
      crumb: 'Privacy Policy',
    },
    '/terms': {
      title: 'Terms & Conditions | Pawhaven',
      description: 'Plain-language storefront terms covering placeholder pricing, delivery windows, returns, and product safety.',
      crumb: 'Terms & Conditions',
    },
    '/contact': {
      title: 'Contact Pawhaven | Customer Support',
      description: 'Reach Pawhaven customer support by email form with clear response expectations for UK and USA shoppers.',
      crumb: 'Contact',
    },
    '/about': {
      title: 'About Pawhaven | Honest Pet Care',
      description: 'The straightforward story behind Pawhaven—what we stock, how orders ship, and our plain-language promises.',
      crumb: 'About',
    },
    '/faq': {
      title: 'Frequently Asked Questions | Pawhaven',
      description: 'Answers about shipping times, customs, returns, lick mat safety, and upcoming online payments at Pawhaven.',
      crumb: 'FAQ',
      withFaq: true,
    },
    '/cart': {
      title: 'Your Cart | Pawhaven',
      description: 'Review your selected pet care items, adjust quantities, and check estimated shipping before checkout.',
      crumb: 'Cart',
      robots: 'noindex, follow',
    },
    '/checkout': {
      title: 'Checkout | Pawhaven',
      description: 'Guest checkout preview showing your complete total before online payment opens.',
      crumb: 'Checkout',
      robots: 'noindex, follow',
    },
    '/order-confirmation': {
      title: 'Order Confirmation | Pawhaven',
      description: 'Order confirmation status for Pawhaven purchases once online payments are active.',
      crumb: 'Order Confirmation',
      robots: 'noindex, follow',
    },
    '/track-order': {
      title: 'Track Order | Pawhaven',
      description: 'Check dispatch and delivery guidance for your Pawhaven parcel.',
      crumb: 'Track Order',
      robots: 'noindex, follow',
    },
  };

  if (staticPages[path]) {
    const meta = staticPages[path];
    const breadcrumbs = [homeCrumb, { name: meta.crumb, path }];
    const jsonLd: Record<string, unknown>[] = [organizationSchema(), breadcrumbSchema(breadcrumbs)];
    if (meta.withFaq) {
      jsonLd.push(
        faqSchema([
          {
            question: 'Where do Pawhaven orders ship from?',
            answer: SITE_CONFIG.fulfilmentSummary,
          },
          {
            question: 'What is your return window?',
            answer: `${SITE_CONFIG.returnWindowDays} days from delivery for unused items in original condition.`,
          },
        ])
      );
    }
    return {
      title: clampText(meta.title, 59),
      description: clampText(meta.description, 154),
      canonicalPath: path,
      canonicalUrl: absoluteUrl(path),
      robots: meta.robots ?? 'index, follow',
      ogType: 'website',
      ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
      breadcrumbs,
      jsonLd,
    };
  }

  // 404 fallback
  return {
    title: 'Page Not Found | Pawhaven',
    description: 'The page you requested could not be found on Pawhaven. Browse collections or care guides instead.',
    canonicalPath: '/404',
    canonicalUrl: absoluteUrl('/404'),
    robots: 'noindex, follow',
    ogType: 'website',
    ogImage: absoluteUrl(DEFAULT_OG_IMAGE),
    breadcrumbs: [homeCrumb, { name: 'Not found', path: '/404' }],
    jsonLd: [organizationSchema()],
  };
}
