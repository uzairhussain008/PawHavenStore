import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function AboutPage() {
  const seo = getRouteSeo('/about');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-6 border-b border-[#E6E1D6]">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          About {SITE_CONFIG.businessName}
        </h1>
      </header>

      <div className="space-y-7 text-[17px] text-[#111111]/90 leading-[1.72]">
        <p>
          {SITE_CONFIG.businessName} is a small, straightforward online store built around a simple
          idea: most pet owners do not need a warehouse full of novelty gadgets—just a handful of
          useful everyday items explained honestly.
        </p>

        <p>
          Rather than filling pages with exaggerated promises, fake countdown timers, or invented
          reviews, we focus on clear dimensions in centimetres and inches, plain care instructions,
          and upfront safety notes—including reminders to supervise feeding enrichment tools and
          check ingredient labels carefully.
        </p>

        <section className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-8">
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            How we keep things honest
          </h2>
          <ul className="mt-4 space-y-3 list-disc pl-6 text-[#55585C]">
            <li>
              <strong className="text-[#111111]">Realistic shipping times:</strong>{' '}
              {SITE_CONFIG.fulfilmentSummary} We list processing time ({SITE_CONFIG.processingTime})
              alongside estimated international transit ranges instead of promising express air
              shipping we cannot guarantee.
            </li>
            <li>
              <strong className="text-[#111111]">No inflated claims:</strong> We do not make health,
              calming, or anxiety claims for our products. Our silicone lick mat is described for
              what it is: supervised feeding enrichment.
            </li>
            <li>
              <strong className="text-[#111111]">No fabricated proof:</strong> You will not find
              invented customer reviews, stock counters, press logos, or stock-photo teams on this
              site.
            </li>
            <li>
              <strong className="text-[#111111]">Clear pre-launch labelling:</strong> Until final
              photography, carrier lanes, and hosted checkout are confirmed, placeholder prices,
              placeholder images, and draft guides are labelled openly.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">Where we serve</h2>
          <p className="mt-3">
            The store is set up for households in the United States (USD) and the United Kingdom
            (GBP). Switch regions at any time from the header to view matching currency prices and
            delivery estimates.
          </p>
        </section>

        <section className="pt-6 border-t border-[#E6E1D6] flex flex-wrap gap-3 text-[15px] font-semibold">
          <Link
            to="/collections/walk-travel"
            className="min-h-[44px] px-5 rounded-full bg-[#111111] text-white inline-flex items-center hover:bg-[#222222] transition-colors"
          >
            Explore our products
          </Link>
          <Link
            to="/guides"
            className="min-h-[44px] px-5 rounded-full border border-[#111111]/25 bg-[#FFFFFF] text-[#111111] inline-flex items-center hover:border-[#111111] hover:bg-[#FFE500] transition-colors"
          >
            Read our care guides
          </Link>
          <Link
            to="/contact"
            className="min-h-[44px] px-5 rounded-full border border-[#111111]/25 bg-[#FFFFFF] text-[#111111] inline-flex items-center hover:border-[#111111] hover:bg-[#FFE500] transition-colors"
          >
            Get in touch
          </Link>
        </section>
      </div>
    </div>
  );
}
