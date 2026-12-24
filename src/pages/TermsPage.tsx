import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function TermsPage() {
  const seo = getRouteSeo('/terms');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-6 border-b border-[#E6E1D6]">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-[14px] text-[#55585C]">Last updated {SITE_CONFIG.lastUpdated}</p>
      </header>

      <div className="space-y-8 text-[17px] text-[#111111]/90 leading-[1.7]">
        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            1. Store status &amp; placeholder content
          </h2>
          <p className="mt-3">
            This storefront is operated by <strong>{SITE_CONFIG.legalName}</strong>. Until live
            payments open, prices displayed are placeholders and online checkout is inactive (
            {SITE_CONFIG.paymentNotice}). No binding order contract is formed until live payment is
            accepted and confirmed in writing.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            2. Pricing, currencies &amp; taxes
          </h2>
          <p className="mt-3">
            Prices are shown in USD (USA) or GBP (UK) based on your selected region.
            Import duties, VAT, or local sales taxes may apply depending on destination customs
            rules. Please review our{' '}
            <Link
              to="/shipping-delivery"
              className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
            >
              Shipping &amp; Delivery policy
            </Link>{' '}
            for details.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            3. Product use &amp; pet safety
          </h2>
          <p className="mt-3">
            Products sold by {SITE_CONFIG.businessName} are everyday pet accessories and feeding
            enrichment tools. They are not veterinary treatments or medical devices, and we make no
            health, calming, or anxiety claims. Always supervise pets around silicone lick mats,
            leashes, beds, and handles, and inspect items regularly for wear.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            4. Delivery, returns &amp; consumer rights
          </h2>
          <p className="mt-3">
            Delivery windows are estimates, not guaranteed arrival dates. Returns are governed by
            our{' '}
            <Link
              to="/returns-refunds"
              className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
            >
              Returns &amp; Refunds policy
            </Link>{' '}
            ({SITE_CONFIG.returnWindowDays} days from delivery for eligible unused items). Nothing
            in these terms affects statutory consumer rights that cannot be excluded under
            applicable law in your country.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">5. Contact</h2>
          <p className="mt-3">
            {SITE_CONFIG.legalName} · {SITE_CONFIG.businessAddress} ·{' '}
            <a
              href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
              className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
            >
              {SITE_CONFIG.supportEmail}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
