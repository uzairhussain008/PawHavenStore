import { AlertTriangle, ArrowRight } from 'lucide-react';
import { getGuideBySlug, getLiveProductBySlug } from '../lib/catalog';
import { COLLECTION_MAP } from '../data/collections';
import { getRouteSeo } from '../lib/seo';
import { formatMoney } from '../lib/currency';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Accordion } from '../components/Accordion';
import { NotFoundPage } from './NotFoundPage';

export function GuideDetailPage({ slug }: { slug: string }) {
  const guide = getGuideBySlug(slug);
  const { currency } = useStore();

  if (!guide) return <NotFoundPage />;

  const seo = getRouteSeo(`/guides/${guide.slug}`);
  const collection = COLLECTION_MAP[guide.collectionSlug];
  const relatedProducts = guide.relatedProductSlugs
    .map((pSlug) => getLiveProductBySlug(pSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-8 border-b border-[#E6E1D6]">
        <p className="text-[14px] text-[#55585C] flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-[#111111]">{guide.statusLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.author}</span>
          <span aria-hidden="true">·</span>
          <span>Last updated {guide.lastUpdated}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.readTime}</span>
        </p>

        <h1 className="mt-3 font-display text-[36px] sm:text-[46px] font-semibold tracking-[-0.02em] text-[#111111] leading-[1.1]">
          {guide.title}
        </h1>

        <p className="mt-5 text-[18px] text-[#55585C] leading-relaxed">{guide.intro}</p>
      </header>

      <div className="space-y-10">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-[28px] font-semibold text-[#111111]">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="mt-3 text-[17px] text-[#111111]/90 leading-[1.7]">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 space-y-2.5 text-[17px] text-[#111111]/90 list-disc pl-6 leading-relaxed">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
            {section.warningNote && (
              <div className="mt-5 rounded-[20px] border border-[#B3362B]/40 bg-[#FAECEA] p-5 text-[16px] text-[#111111] flex items-start gap-3">
                <AlertTriangle
                  className="w-5 h-5 text-[#B3362B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">{section.warningNote}</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {guide.faq.length > 0 && (
        <section className="mt-12 pt-10 border-t border-[#E6E1D6]">
          <h2 className="font-display text-[28px] font-semibold text-[#111111] mb-4">
            Frequently asked questions
          </h2>
          <Accordion items={guide.faq} defaultOpenIndex={0} />
        </section>
      )}

      {/* Related products and collection links */}
      <section className="mt-12 pt-10 border-t border-[#E6E1D6]">
        <h2 className="font-display text-[26px] font-semibold text-[#111111] mb-5">
          Related items
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {relatedProducts.map((product) => (
            <Link
              key={product.slug}
              to={`/products/${product.slug}`}
              className="rounded-[22px] border border-[#E6E1D6] bg-[#F4EEE1] p-4 flex items-center gap-4 hover:border-[#111111] transition-colors"
            >
              {product.images[0] && (
                <img
                  src={product.images[0].src}
                  alt=""
                  width={68}
                  height={68}
                  loading="lazy"
                  className="w-[68px] h-[68px] object-cover rounded-[14px] bg-[#EDE6D6] shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="font-display font-semibold text-[17px] text-[#111111] truncate">
                  {product.name}
                </div>
                <div className="font-display text-[17px] font-bold text-[#111111] tabular-nums">
                  {formatMoney(product.prices[currency], currency)}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {collection && (
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              to={`/collections/${collection.slug}`}
              className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white bg-[#111111] hover:bg-[#222222] rounded-full px-5 min-h-[44px] transition-colors"
            >
              <span>Explore {collection.name}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/guides"
              className="inline-flex items-center text-[14.5px] font-semibold text-[#111111] border border-[#111111]/25 hover:border-[#111111] rounded-full px-5 min-h-[44px] transition-colors"
            >
              Back to all guides
            </Link>
          </div>
        )}
      </section>
    </article>
  );
}
