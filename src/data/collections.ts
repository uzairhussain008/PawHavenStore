import type { CollectionSlug } from '../lib/types';

export interface CollectionMeta {
  slug: CollectionSlug;
  name: string;
  shortName: string;
  tagline: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  guideSlugs: string[];
}

export const COLLECTIONS: CollectionMeta[] = [
  {
    slug: 'feeding-enrichment',
    name: 'Feeding & Enrichment',
    shortName: 'Feeding & Enrichment',
    tagline: 'Simple tools for slower, supervised snack time.',
    intro:
      'Practical feeding enrichment tools designed to slow down spreadable meals and snacks. Every item lists materials, washing notes, and supervision guidance plainly.',
    seoTitle: 'Feeding & Enrichment | Pawhaven',
    seoDescription:
      'Shop silicone lick mats and practical feeding enrichment tools for dogs with clear care and safety instructions.',
    guideSlugs: ['how-to-use-a-lick-mat-safely'],
  },
  {
    slug: 'walk-travel',
    name: 'Walk & Travel',
    shortName: 'Walk & Travel',
    tagline: 'Durable daily leashes and cleaner hydration on the move.',
    intro:
      'Everyday walking gear chosen for grip, simple care, and straightforward sizing—plus our mix-and-match Walk Kit combining the rope leash set and travel water bottle.',
    seoTitle: 'Walk & Travel Essentials | Pawhaven',
    seoDescription:
      'Braided rope leash sets, portable travel water bottles with bowls, and the mix-and-match Walk Kit bundle.',
    guideSlugs: ['how-to-choose-a-dog-leash', 'travelling-with-your-dog-checklist'],
  },
  {
    slug: 'beds-comfort',
    name: 'Beds & Comfort',
    shortName: 'Beds & Comfort',
    tagline: 'Quiet resting spots and easy fabric upkeep at home.',
    intro:
      'Soft resting pieces paired with practical hair-removal tools so living rooms, sofas, and pet corners stay tidy without disposable refills.',
    seoTitle: 'Beds & Comfort | Pawhaven',
    seoDescription:
      'Plush oatmeal donut beds and reusable pet hair rollers with honest dimensions and care details.',
    guideSlugs: ['travelling-with-your-dog-checklist'],
  },
];

export const COLLECTION_MAP: Record<CollectionSlug, CollectionMeta> = COLLECTIONS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<CollectionSlug, CollectionMeta>
);
