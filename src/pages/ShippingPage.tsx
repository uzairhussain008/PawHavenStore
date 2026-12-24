import { COUNTRY_LIST, SITE_CONFIG } from '../config/site';
import { formatMoney } from '../lib/currency';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ShippingPage() {
  const seo = getRouteSeo('/shipping-delivery');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="mb-10 pb-6 border-b border-[#E6E1D6]">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Shipping &amp; Delivery
        </h1>
        <p className="mt-3 text-[14px] text-[#55585C]">Last updated {SITE_CONFIG.lastUpdated}</p>
      </header>

      <div className="space-y-8 text-[17px] text-[#111111]/90 leading-[1.7]">
        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Where orders ship from
          </h2>
          <p className="mt-3">{SITE_CONFIG.fulfilmentSummary}</p>
          <p className="mt-3">
            Because orders travel internationally, please plan ahead rather than counting on
            next-day or express delivery. Total arrival time equals processing time plus transit
            time.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">Processing time</h2>
          <p className="mt-3">
            Orders are normally prepared and handed to the carrier within{' '}
            <strong>{SITE_CONFIG.processingTime}</strong> after payment confirmation. Weekends and
            public holidays are not counted as business days.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Estimated delivery ranges
          </h2>
          <div className="mt-4 overflow-x-auto rounded-[22px] border border-[#E6E1D6] bg-[#F4EEE1] px-5 py-2">
            <table className="w-full text-left border-collapse text-[15px]">
              <thead>
                <tr className="border-b border-[#E6E1D6] text-[#111111]">
                  <th scope="col" className="py-3 pr-4 font-semibold">Destination</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Estimated transit</th>
                  <th scope="col" className="py-3 font-semibold">Placeholder shipping fee</th>
                </tr>
              </thead>
              <tbody>
                {COUNTRY_LIST.map((c) => (
                  <tr key={c.code} className="border-b last:border-b-0 border-[#E6E1D6] text-[#55585C]">
                    <td className="py-3 pr-4 font-semibold text-[#111111]">{c.label}</td>
                    <td className="py-3 pr-4">{c.deliveryRangeLabel}</td>
                    <td className="py-3 tabular-nums">
                      {formatMoney(c.shippingPlaceholder, c.currency)} (free over{' '}
                      {formatMoney(c.freeShippingThresholdPlaceholder, c.currency)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[14px] text-[#55585C]">
            Shipping fees and thresholds above are placeholders until final carrier rates are
            confirmed.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Customs duties, VAT &amp; local taxes
          </h2>
          <p className="mt-3">
            Depending on your destination country and the value of your parcel, import duties, VAT,
            or local sales taxes may be charged by customs authorities upon arrival.
          </p>
          <ul className="mt-3 space-y-2 list-disc pl-6 text-[#55585C]">
            {COUNTRY_LIST.map((c) => (
              <li key={c.code}>
                <strong className="text-[#111111]">{c.label}:</strong> {c.customsNote}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-[28px] font-semibold text-[#111111]">
            Split parcels &amp; delays
          </h2>
          <p className="mt-3">
            Multi-item orders—including bundles such as the Walk Kit—may ship in separate parcels if
            items are stored in different partner warehouses. Customs inspections, weather events,
            or peak holiday volumes can occasionally extend transit beyond the estimated window.
          </p>
        </section>

        <section className="pt-6 border-t border-[#E6E1D6] text-[15px] text-[#55585C]">
          Questions about a delivery window? Visit our{' '}
          <Link
            to="/track-order"
            className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
          >
            track order page
          </Link>{' '}
          or email{' '}
          <a
            href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
            className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
          >
            {SITE_CONFIG.supportEmail}
          </a>
          .
        </section>
      </div>
    </div>
  );
}
