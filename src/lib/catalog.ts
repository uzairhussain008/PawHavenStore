import rawProducts from '../../data/products.json';
import { GUIDES, type GuideArticle } from '../data/guides';
import { COLLECTIONS, COLLECTION_MAP, type CollectionMeta } from '../data/collections';
import type { CollectionSlug, Product } from './types';

const ALL_PRODUCTS = rawProducts as Product[];

export function getAllRawProductsForTesting(): Product[] {
  return ALL_PRODUCTS;
}

/**
 * Only products with status === "live" are ever exposed on the storefront,
 * in search, in sitemap.xml, or in JSON-LD.
 */
export function getLiveProducts(): Product[] {
  return ALL_PRODUCTS.filter((product) => product.status === 'live');
}

export function getLiveProductBySlug(slug: string): Product | undefined {
  return getLiveProducts().find((product) => product.slug === slug);
}

export function getLiveProductsByCollection(slug: CollectionSlug): Product[] {
  return getLiveProducts().filter((product) => product.category === slug);
}

export function getRelatedProducts(product: Product, limit = 3): Product[] {
  const live = getLiveProducts();
  const mapped = product.relatedSlugs
    .map((slug) => live.find((item) => item.slug === slug))
    .filter((item): item is Product => Boolean(item) && item!.slug !== product.slug);

  if (mapped.length >= limit) return mapped.slice(0, limit);

  const fallback = live.filter(
    (item) => item.slug !== product.slug && !mapped.some((m) => m.slug === item.slug)
  );
  return [...mapped, ...fallback].slice(0, limit);
}

export function getGuidesForProduct(product: Product): GuideArticle[] {
  return product.guideSlugs
    .map((slug) => GUIDES.find((guide) => guide.slug === slug))
    .filter((guide): guide is GuideArticle => Boolean(guide));
}

export function getGuidesForCollection(slug: CollectionSlug): GuideArticle[] {
  const collection = COLLECTION_MAP[slug];
  if (!collection) return [];
  return collection.guideSlugs
    .map((gSlug) => GUIDES.find((guide) => guide.slug === gSlug))
    .filter((guide): guide is GuideArticle => Boolean(guide));
}

export function getCollections(): CollectionMeta[] {
  return COLLECTIONS;
}

export function getCollectionBySlug(slug: string): CollectionMeta | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function getAllGuides(): GuideArticle[] {
  return GUIDES;
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function searchCatalog(query: string): {
  products: Product[];
  guides: GuideArticle[];
} {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      products: getLiveProducts().slice(0, 4),
      guides: GUIDES.slice(0, 2),
    };
  }

  const products = getLiveProducts().filter((product) => {
    const haystack = [
      product.name,
      product.shortBenefit,
      product.description,
      product.category.replace('-', ' '),
      ...product.benefits,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const guides = GUIDES.filter((guide) => {
    const haystack = [guide.title, guide.excerpt, guide.intro].join(' ').toLowerCase();
    return haystack.includes(q);
  });

  return { products, guides };
}
