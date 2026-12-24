import type { CurrencyCode } from '../config/site';

export type CollectionSlug = 'feeding-enrichment' | 'walk-travel' | 'beds-comfort';

export type ProductStatus = 'live' | 'hidden';

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  cropClass?: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  optionType: string;
  inStock: boolean;
  sku: string;
}

export interface ProductSizeGuideRow {
  option: string;
  bestFor: string;
  notes: string;
}

export interface ProductSizeGuide {
  heading: string;
  intro: string;
  rows: ProductSizeGuideRow[];
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface ProductSpecs {
  material: string;
  dimensions: string;
  weight: string;
  care: string;
  included: string;
}

export interface Product {
  slug: string;
  name: string;
  category: CollectionSlug;
  status: ProductStatus;
  isBundle: boolean;
  bundleItems?: string[];
  placeholderPrice: boolean;
  placeholderImage: boolean;
  prices: Record<CurrencyCode, number>;
  shortBenefit: string;
  description: string;
  images: ProductImage[];
  variants: ProductVariant[];
  benefits: string[];
  specs: ProductSpecs;
  sizeGuide: ProductSizeGuide | null;
  careAndSafety: string[];
  faq: ProductFaqItem[];
  relatedSlugs: string[];
  guideSlugs: string[];
  seoTitle: string;
  seoDescription: string;
}

export interface CartItem {
  key: string;
  slug: string;
  name: string;
  variantId: string;
  variantLabel: string;
  image: string;
  imageAlt: string;
  quantity: number;
  bundleSummary?: string;
  prices: Record<CurrencyCode, number>;
}
