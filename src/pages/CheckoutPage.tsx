import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, Lock } from 'lucide-react';
import { COUNTRY_LIST, SITE_CONFIG, formatDeliveryEstimateLine, type CountryCode } from '../config/site';
import { calculateShipping, formatMoney } from '../lib/currency';
import {
  buildCheckoutPayload,
  createCheckoutSession,
  validateCheckoutCustomer,
  type CheckoutCustomer,
  type CreateCheckoutResult,
} from '../lib/checkout';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function CheckoutPage() {
  const { items, currency, country, countryConfig, subtotal, setCountry, hydrated } = useStore();
  const seo = getRouteSeo('/checkout');

  const [customer, setCustomer] = useState<CheckoutCustomer>({
    email: '',
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    region: '',
    postalCode: '',
    country,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Exclude<
    CreateCheckoutResult,
    { status: 'redirect' }
  > | null>(null);

  useEffect(() => {
    setCustomer((prev) => ({ ...prev, country }));
  }, [country]);

  const shipping = calculateShipping(subtotal, country);
  const total = subtotal + shipping.amount;

  const updateField = (field: keyof CheckoutCustomer, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    const validationErrors = validateCheckoutCustomer(customer);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const payload = buildCheckoutPayload(items, customer, currency, subtotal, shipping.amount);
    const checkoutResult = await createCheckoutSession(payload);
    setSubmitting(false);

    if (checkoutResult.status === 'redirect') {
      // Once Safepay hosted checkout is live, navigate to the provider-hosted page
      window.location.assign(checkoutResult.checkoutUrl);
      return;
    }

    // Never fake a successful order or clear the cart when payment is not connected
    setResult(checkoutResult);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <div className="mb-8">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Guest checkout
        </h1>
        <p className="mt-2 text-[16px] text-[#55585C]">
          Review your full total below. No account required and no card details are collected on
          this page.
        </p>
      </div>

      {/* Clear honest payment status notice */}
      <div className="mb-8 rounded-[22px] border border-[#FFA21A]/50 bg-[#FFF5DF] p-4 sm:p-5 flex items-start gap-3 text-[15px] text-[#111111]">
        <Info className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">{SITE_CONFIG.paymentNotice}</p>
          <p className="mt-1 text-[#55585C] leading-relaxed">
            This checkout connects to our Cloudflare Pages checkout endpoint (ready for{' '}
            {SITE_CONFIG.paymentProviderPlanned} hosted checkout). Submitting this form will not
            charge you or place a real order.
          </p>
        </div>
      </div>

      {!hydrated ? (
        <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-10 text-center text-[#55585C]">
          Loading checkout…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-10 text-center">
          <p className="text-[17px] text-[#55585C]">
            Your cart is empty. Add an item before proceeding to checkout.
          </p>
          <Link
            to="/collections/walk-travel"
            className="mt-5 min-h-[48px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[15px] inline-flex items-center hover:bg-[#222222]"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-6">
            <section className="rounded-[26px] border border-[#E6E1D6] bg-[#FAF7F0] p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-[23px] font-semibold text-[#111111]">
                Contact details
              </h2>
              <div>
                <label htmlFor="checkout-email" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                  Email address <span className="text-[#B3362B]">*</span>
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={customer.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                    errors.email ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
                  }`}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                />
                {errors.email && (
                  <p id="checkout-email-error" className="mt-1 text-[13px] text-[#B3362B]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                  Phone number (optional, for courier updates)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={customer.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-[#C9C3B5] bg-[#FFFFFF] text-[16px]"
                />
              </div>
            </section>

            <section className="rounded-[26px] border border-[#E6E1D6] bg-[#FAF7F0] p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-[23px] font-semibold text-[#111111]">
                Shipping address
              </h2>

              <div>
                <label htmlFor="checkout-country" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                  Country / Region
                </label>
                <select
                  id="checkout-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value as CountryCode)}
                  className="w-full min-h-[46px] px-4 rounded-xl border border-[#C9C3B5] bg-[#FFFFFF] text-[16px]"
                >
                  {COUNTRY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label} ({c.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="checkout-name" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                  Full name <span className="text-[#B3362B]">*</span>
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={customer.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                    errors.fullName ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
                  }`}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'checkout-name-error' : undefined}
                />
                {errors.fullName && (
                  <p id="checkout-name-error" className="mt-1 text-[13px] text-[#B3362B]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-address1" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                  Street address <span className="text-[#B3362B]">*</span>
                </label>
                <input
                  id="checkout-address1"
                  type="text"
                  autoComplete="address-line1"
                  value={customer.addressLine1}
                  onChange={(e) => updateField('addressLine1', e.target.value)}
                  className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                    errors.addressLine1 ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
                  }`}
                  aria-invalid={Boolean(errors.addressLine1)}
                  aria-describedby={errors.addressLine1 ? 'checkout-address1-error' : undefined}
                />
                {errors.addressLine1 && (
                  <p id="checkout-address1-error" className="mt-1 text-[13px] text-[#B3362B]">
                    {errors.addressLine1}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                    City <span className="text-[#B3362B]">*</span>
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    autoComplete="address-level2"
                    value={customer.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                      errors.city ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
                    }`}
                    aria-invalid={Boolean(errors.city)}
                  />
                  {errors.city && (
                    <p className="mt-1 text-[13px] text-[#B3362B]">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
                    Postal / ZIP code <span className="text-[#B3362B]">*</span>
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    autoComplete="postal-code"
                    value={customer.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                      errors.postalCode ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
                    }`}
                    aria-invalid={Boolean(errors.postalCode)}
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-[13px] text-[#B3362B]">{errors.postalCode}</p>
                  )}
                </div>
              </div>
            </section>

            {/* Payment section (never collects card numbers!) */}
            <section className="rounded-[26px] border border-[#E6E1D6] bg-[#FAF7F0] p-6 sm:p-7">
              <div className="flex items-center gap-2 text-[#111111]">
                <Lock className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-display text-[23px] font-semibold">Payment</h2>
              </div>
              <p className="mt-2 text-[15px] text-[#55585C] leading-relaxed">
                {SITE_CONFIG.paymentNotice}. When payments launch, clicking continue will redirect
                you securely to {SITE_CONFIG.paymentProviderPlanned} hosted checkout. Pawhaven
                never stores or collects card numbers directly.
              </p>

              {result && (
                <div
                  role="alert"
                  className={`mt-4 rounded-[18px] border p-4 text-[15px] flex items-start gap-3 ${
                    result.status === 'error'
                      ? 'border-[#B3362B]/40 bg-[#FAECEA] text-[#B3362B]'
                      : 'border-[#FFA21A]/50 bg-[#FFF5DF] text-[#111111]'
                  }`}
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      {result.status === 'error'
                        ? 'Checkout unavailable'
                        : SITE_CONFIG.paymentNotice}
                    </p>
                    <p className="mt-1 text-[14px] leading-relaxed">{result.message}</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full min-h-[54px] px-6 py-3.5 rounded-full bg-[#111111] text-white font-semibold text-[16px] hover:bg-[#222222] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Checking payment service…'
                  : `Continue to payment (${formatMoney(total, currency)})`}
              </button>
            </section>
          </form>

          {/* Full total summary */}
          <aside className="lg:col-span-5 rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-7 lg:sticky lg:top-[96px]">
            <h2 className="font-display text-[24px] font-semibold text-[#111111] mb-5">
              Order summary
            </h2>

            <ul className="divide-y divide-[#E6E1D6]">
              {items.map((item) => (
                <li key={item.key} className="py-3 flex justify-between gap-4 text-[15px]">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111111]">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="text-[13px] text-[#55585C]">
                      {item.bundleSummary || item.variantLabel}
                    </p>
                  </div>
                  <span className="font-semibold text-[#111111] tabular-nums whitespace-nowrap">
                    {formatMoney(item.prices[currency] * item.quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 pt-4 border-t border-[#E6E1D6] space-y-2.5 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-[#55585C]">Subtotal</dt>
                <dd className="tabular-nums font-semibold text-[#111111]">
                  {formatMoney(subtotal, currency)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#55585C]">Shipping ({countryConfig.shortLabel})</dt>
                <dd className="tabular-nums font-semibold text-[#111111]">
                  {shipping.isFree ? 'Free' : formatMoney(shipping.amount, currency)}
                </dd>
              </div>
              <div className="pt-3 border-t border-[#E6E1D6] flex justify-between items-baseline text-[17px] font-semibold text-[#111111]">
                <dt>Total before payment</dt>
                <dd className="font-display text-[26px] font-bold tabular-nums">
                  {formatMoney(total, currency)}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[13px] text-[#55585C] leading-relaxed">
              Delivery estimate: {formatDeliveryEstimateLine(countryConfig.code)}.{' '}
              {countryConfig.customsNote}
            </p>
            <p className="mt-2 text-[13px] text-[#55585C]">{SITE_CONFIG.pricingNotice}</p>

            <Link
              to="/cart"
              className="mt-5 inline-flex items-center min-h-[44px] text-[14px] font-semibold text-[#111111] underline decoration-[#FFA21A] decoration-2 underline-offset-4"
            >
              Edit cart
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
