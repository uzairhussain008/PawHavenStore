import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function TrackOrderPage() {
  const seo = getRouteSeo('/track-order');
  const [orderRef, setOrderRef] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [checked, setChecked] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderRef.trim() || !email.trim()) {
      setError('Please enter both your order reference and email address.');
      setChecked(false);
      return;
    }
    setError('');
    setChecked(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
        Track your order
      </h1>
      <p className="mt-3 text-[17px] text-[#55585C] leading-relaxed">
        {SITE_CONFIG.fulfilmentSummary} Processing takes {SITE_CONFIG.processingTime}, followed by{' '}
        {SITE_CONFIG.countries.USA.deliveryRangeLabel} depending on destination (UK or USA).
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-8 space-y-5"
      >
        <div>
          <label htmlFor="track-order-ref" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
            Order reference
          </label>
          <input
            id="track-order-ref"
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder="e.g. PH-1001"
            className="w-full min-h-[46px] px-4 rounded-xl border border-[#C9C3B5] bg-[#FFFFFF] text-[16px]"
          />
        </div>

        <div>
          <label htmlFor="track-order-email" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
            Email used at checkout
          </label>
          <input
            id="track-order-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full min-h-[46px] px-4 rounded-xl border border-[#C9C3B5] bg-[#FFFFFF] text-[16px]"
          />
        </div>

        {error && (
          <p role="alert" className="text-[14px] text-[#B3362B]">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[15px] hover:bg-[#222222] transition-colors cursor-pointer"
        >
          Check status
        </button>

        {checked && (
          <div
            role="status"
            className="rounded-[18px] border border-[#FFA21A]/50 bg-[#FFF5DF] p-4 text-[15px] text-[#111111] flex items-start gap-3"
          >
            <Info className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Live automated order tracking is not connected yet because online payments are not
              active on this store. Once launched, courier tracking links will be emailed on
              dispatch and available here. For manual assistance, contact{' '}
              <a
                href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
                className="text-[#111111] font-semibold underline decoration-[#FFA21A] decoration-2 underline-offset-4"
              >
                {SITE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </div>
        )}
      </form>

      <div className="mt-6 flex flex-wrap gap-6 text-[15px] font-semibold">
        <Link
          to="/shipping-delivery"
          className="text-[#111111] underline decoration-[#FFA21A] decoration-2 underline-offset-4"
        >
          Shipping &amp; delivery windows
        </Link>
        <Link
          to="/contact"
          className="text-[#111111] underline decoration-[#FFA21A] decoration-2 underline-offset-4"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
