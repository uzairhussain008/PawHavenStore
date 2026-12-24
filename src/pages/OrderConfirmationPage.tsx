import { Info } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function OrderConfirmationPage() {
  const seo = getRouteSeo('/order-confirmation');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#111111]">
          <Info className="w-5 h-5" aria-hidden="true" />
          <span>No active order found</span>
        </div>

        <h1 className="mt-3 font-display text-[36px] sm:text-[42px] font-semibold text-[#111111]">
          Order confirmation
        </h1>

        <p className="mt-4 text-[17px] text-[#55585C] leading-relaxed">
          {SITE_CONFIG.paymentNotice}. Once hosted checkout via{' '}
          {SITE_CONFIG.paymentProviderPlanned} is connected, confirmed orders and receipts will
          appear here immediately after payment verification.
        </p>

        <p className="mt-3 text-[16px] text-[#55585C] leading-relaxed">
          If you landed on this page expecting a confirmation, no payment has been collected from
          this preview storefront. Please check your cart or contact{' '}
          <a
            href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
            className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
          >
            {SITE_CONFIG.supportEmail}
          </a>{' '}
          with any questions.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/cart"
            className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#111111] text-white font-semibold text-[15px] inline-flex items-center hover:bg-[#222222] transition-colors"
          >
            Return to cart
          </Link>
          <Link
            to="/"
            className="min-h-[48px] px-6 py-2.5 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-semibold text-[15px] inline-flex items-center hover:bg-[#FFE500] transition-colors"
          >
            Continue browsing
          </Link>
        </div>
      </div>
    </div>
  );
}
