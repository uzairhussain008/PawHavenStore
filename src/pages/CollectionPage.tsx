import { ArrowRight } from 'lucide-react';
import { getCollectionBySlug, getCollections, getGuidesForCollection, getLiveProductsByCollection } from '../lib/catalog';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import type { CollectionSlug } from '../lib/types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { NotFoundPage } from './NotFoundPage';

export function CollectionPage({ slug }: { slug: CollectionSlug }) {
  const collection = getCollectionBySlug(slug);
  if (!collection) return <NotFoundPage />;

  const products = getLiveProductsByCollection(slug);
  const guides = getGuidesForCollection(slug);
  const otherCollections = getCollections().filter((c) => c.slug !== slug);
  const seo = getRouteSeo(`/collections/${slug}`);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="max-w-3xl mb-12">
        <h1 className="font-display text-[40px] sm:text-[50px] font-semibold tracking-[-0.02em] text-[#111111] leading-[1.08]">
          {collection.name}
        </h1>
        <p className="mt-3 text-[18px] text-[#55585C] leading-relaxed">{collection.intro}</p>
      </header>

      {products.length === 0 ? (
        <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-10 text-center">
          <p className="text-[17px] text-[#55585C]">
            No live products are currently published in this collection.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center min-h-[44px] px-5 rounded-full bg-[#111111] text-white font-semibold text-[15px] hover:bg-[#222222] transition-colors"
          >
            Return to storefront
          </Link>
        </div>
      ) : (
        <section aria-label={`${collection.name} products`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E6E1D6]">
          <h2 className="font-display text-[30px] font-semibold text-[#111111] mb-6">
            Related care guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {guides.map((guide) => (
              <article
                key={guide.slug}
                className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-7 flex flex-col"
              >
                <div className="text-[13px] text-[#55585C] flex items-center gap-2">
                  <span>{guide.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.statusLabel}</span>
                </div>
                <h3 className="mt-2.5 font-display text-[23px] font-semibold text-[#111111] leading-snug">
                  <Link
                    to={`/guides/${guide.slug}`}
                    className="hover:underline decoration-[#FFA21A] decoration-2 underline-offset-4"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2.5 text-[15px] text-[#55585C] leading-relaxed flex-1">
                  {guide.excerpt}
                </p>
                <Link
                  to={`/guides/${guide.slug}`}
                  className="mt-5 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#111111] border border-[#111111] bg-[#FFFFFF] hover:bg-[#111111] hover:text-white rounded-full pl-5 pr-4 min-h-[44px] w-fit transition-colors"
                >
                  <span>Read article</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 pt-10 border-t border-[#E6E1D6]">
        <h2 className="font-display text-[19px] font-semibold text-[#111111] mb-4">
          Browse other collections
        </h2>
        <div className="flex flex-wrap gap-3">
          {otherCollections.map((col) => (
            <Link
              key={col.slug}
              to={`/collections/${col.slug}`}
              className="min-h-[44px] px-5 py-2 rounded-full border border-[#111111]/20 bg-[#F4EEE1] text-[15px] font-semibold text-[#111111] hover:border-[#111111] hover:bg-[#FFE500] inline-flex items-center transition-colors"
            >
              {col.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
