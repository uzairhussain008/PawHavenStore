import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ReturnsPage() {
  const seo = getRouteSeo('/returns-refunds');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-6 border-b border-[#E6E1D6]">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Returns &amp; Refunds
        </h1>
        <p className="mt-3 text-[14px] text-[#55585C]">Last updated {SITE_CONFIG.lastUpdated}</p>
      </header>

      <div className="space-y-8 text-[17px] text-[#111111]/90 leading-[1.7]">
        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            {SITE_CONFIG.returnWindowDays}-day return window
          </h2>
          <p className="mt-3">
            You have <strong>{SITE_CONFIG.returnWindowDays} days from the date of delivery</strong>{' '}
            to request a return on eligible items ordered from {SITE_CONFIG.businessName}.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">Condition rules</h2>
          <p className="mt-3">{SITE_CONFIG.returnConditionRule}</p>
          <p className="mt-3">
            For bundle purchases such as the Walk Kit, change-of-mind returns require all items in
            the bundle to be returned together unused. If only one item in a bundle arrives faulty,
            we will address that item individually.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Who pays return shipping
          </h2>
          <p className="mt-3">{SITE_CONFIG.returnShippingRule}</p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">Refund timing</h2>
          <p className="mt-3">{SITE_CONFIG.refundTiming}</p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            How to start a return
          </h2>
          <ol className="mt-3 space-y-2 list-decimal pl-6 text-[#55585C]">
            <li>
              Email{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
                className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
              >
                {SITE_CONFIG.supportEmail}
              </a>{' '}
              or use our{' '}
              <Link
                to="/contact"
                className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
              >
                contact form
              </Link>{' '}
              with your order reference and reason for return.
            </li>
            <li>
              If an item arrived damaged or incorrect, attach a clear photo of the item and outer
              packaging so we can resolve it promptly.
            </li>
            <li>
              Wait for written return instructions and the correct return address before posting the
              parcel. Do not send items back to an unconfirmed warehouse address.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
}
