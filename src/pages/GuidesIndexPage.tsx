import { ArrowRight } from 'lucide-react';
import { getAllGuides } from '../lib/catalog';
import { COLLECTION_MAP } from '../data/collections';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function GuidesIndexPage() {
  const guides = getAllGuides();
  const seo = getRouteSeo('/guides');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="max-w-3xl mb-12">
        <h1 className="font-display text-[40px] sm:text-[50px] font-semibold tracking-[-0.02em] text-[#111111] leading-[1.08]">
          Pet care guides
        </h1>
        <p className="mt-3 text-[18px] text-[#55585C] leading-relaxed">
          Plain-language articles written to help you pick the right size and use everyday pet gear
          safely. Each guide is currently marked draft for owner review before final publication.
        </p>
      </header>

      <div className="space-y-5">
        {guides.map((guide) => {
          const collection = COLLECTION_MAP[guide.collectionSlug];
          return (
            <article
              key={guide.slug}
              className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#55585C]">
                <span>{collection?.name}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>Updated {guide.lastUpdated}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#111111]">{guide.statusLabel}</span>
              </div>
              <h2 className="mt-2.5 font-display text-[28px] sm:text-[32px] font-semibold text-[#111111] leading-snug">
                <Link
                  to={`/guides/${guide.slug}`}
                  className="hover:underline decoration-[#FFA21A] decoration-2 underline-offset-4"
                >
                  {guide.title}
                </Link>
              </h2>
              <p className="mt-2.5 text-[16px] text-[#55585C] leading-relaxed max-w-[65ch]">
                {guide.excerpt}
              </p>
              <Link
                to={`/guides/${guide.slug}`}
                className="mt-5 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#111111] border border-[#111111] bg-[#FFFFFF] hover:bg-[#111111] hover:text-white rounded-full pl-5 pr-4 min-h-[44px] transition-colors"
              >
                <span>Read guide</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
