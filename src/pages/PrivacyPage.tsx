import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function PrivacyPage() {
  const seo = getRouteSeo('/privacy');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-6 border-b border-[#E6E1D6]">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-[14px] text-[#55585C]">Last updated {SITE_CONFIG.lastUpdated}</p>
      </header>

      <div className="space-y-8 text-[17px] text-[#111111]/90 leading-[1.7]">
        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">Who we are</h2>
          <p className="mt-3">
            This store is operated by <strong>{SITE_CONFIG.dataControllerName}</strong>. Registered
            address: {SITE_CONFIG.businessAddress}. For privacy questions, email{' '}
            <a
              href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
              className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
            >
              {SITE_CONFIG.privacyEmail}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Cookies &amp; browser storage
          </h2>
          <p className="mt-3">{SITE_CONFIG.cookieSummary}</p>
          <p className="mt-3 text-[15px] text-[#55585C]">
            Specifically, your browser stores three local keys strictly for storefront function:
            cart line items, selected country/currency, and dismissal of the essential storage
            notice. Clearing site data in your browser removes these immediately.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Information we collect when you contact us or order
          </h2>
          <p className="mt-3">
            When online payments launch, checkout will collect your name, email address, delivery
            address, optional phone number, and order contents so we can fulfil your order and send
            dispatch updates. Payment card data will be handled exclusively by our hosted payment
            provider ({SITE_CONFIG.paymentProviderPlanned})—never stored on our servers.
          </p>
          <p className="mt-3">
            Currently, online payments are not yet active and this website does not store form
            submissions on a backend database.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Your rights (UK &amp; EU GDPR)
          </h2>
          <p className="mt-3">{SITE_CONFIG.ukGdprNotice}</p>
          <p className="mt-3">
            You also have the right to lodge a complaint with your local data protection authority
            (such as the Information Commissioner&rsquo;s Office in the UK). To exercise any right,
            contact {SITE_CONFIG.privacyEmail}.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            International transfers &amp; retention
          </h2>
          <p className="mt-3">
            Because {SITE_CONFIG.businessName} serves customers in the UK and USA and ships
            from partner warehouses overseas, necessary delivery information (name, address, and
            order details) will be shared with fulfilment and courier partners strictly to deliver
            your parcel when ordering is live. Order records are kept only as long as required for
            customer support, warranty handling, and tax/accounting law [OWNER TO CONFIRM].
          </p>
        </section>
      </div>
    </div>
  );
}
