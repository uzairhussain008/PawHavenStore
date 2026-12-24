import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { calculateShipping, formatMoney } from '../lib/currency';
import { getRouteSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function CartPage() {
  const { items, currency, country, countryConfig, subtotal, updateQuantity, removeFromCart, hydrated } =
    useStore();
  const seo = getRouteSeo('/cart');
  const shipping = calculateShipping(subtotal, country);
  const total = subtotal + shipping.amount;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111] mb-8">
        Your cart
      </h1>

      {!hydrated ? (
        <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-10 text-center text-[#55585C]">
          Loading your cart…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-[#111111] mx-auto stroke-[1.6]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-[26px] font-semibold text-[#111111]">
            Your cart is empty
          </h2>
          <p className="mt-2 text-[16px] text-[#55585C]">
            Explore our everyday feeding, walking, and home essentials to add items.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/collections/walk-travel"
              className="min-h-[48px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[15px] inline-flex items-center hover:bg-[#222222] transition-colors"
            >
              Browse Walk &amp; Travel
            </Link>
            <Link
              to="/collections/feeding-enrichment"
              className="min-h-[48px] px-5 py-3 rounded-full border border-[#111111] bg-[#FFFFFF] text-[#111111] font-semibold text-[15px] inline-flex items-center hover:bg-[#FFE500] transition-colors"
            >
              Browse Feeding &amp; Enrichment
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#E6E1D6] border-t border-b border-[#E6E1D6]">
              {items.map((item) => {
                const unitPrice = item.prices[currency];
                const lineTotal = unitPrice * item.quantity;
                return (
                  <li key={item.key} className="py-6 flex gap-4 sm:gap-6 items-start">
                    <Link to={`/products/${item.slug}`} className="shrink-0">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        width={96}
                        height={96}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-[18px] border border-[#E6E1D6] bg-[#EDE6D6]"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="font-display text-[20px] font-semibold text-[#111111]">
                            <Link
                              to={`/products/${item.slug}`}
                              className="hover:underline decoration-[#FFA21A] decoration-2 underline-offset-4"
                            >
                              {item.name}
                            </Link>
                          </h2>
                          <p className="mt-0.5 text-[14px] text-[#55585C]">
                            {item.bundleSummary || item.variantLabel}
                          </p>
                          <p className="mt-1 text-[14px] text-[#55585C] tabular-nums">
                            {formatMoney(unitPrice, currency)} each
                          </p>
                        </div>

                        <p className="font-display text-[20px] font-bold text-[#111111] tabular-nums whitespace-nowrap">
                          {formatMoney(lineTotal, currency)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="inline-flex items-center border border-[#C9C3B5] rounded-full bg-[#FAF7F0]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#111111] hover:bg-[#F4EEE1] rounded-l-full cursor-pointer"
                          >
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-[36px] text-center text-[15px] font-bold text-[#111111] tabular-nums"
                            aria-label={`Quantity ${item.quantity}`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Increase quantity for ${item.name}`}
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#111111] hover:bg-[#F4EEE1] rounded-r-full cursor-pointer"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#B3362B] hover:bg-[#FAECEA] rounded-full transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-[13px] text-[#55585C]">{SITE_CONFIG.pricingNotice}</p>
          </div>

          {/* Order summary */}
          <aside className="lg:col-span-4 rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-7">
            <h2 className="font-display text-[24px] font-semibold text-[#111111]">Order summary</h2>

            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#55585C]">Subtotal</dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {formatMoney(subtotal, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#55585C]">
                  Estimated shipping ({countryConfig.shortLabel})
                </dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {shipping.isFree ? 'Free' : formatMoney(shipping.amount, currency)}
                </dd>
              </div>
              <div className="pt-3 border-t border-[#E6E1D6] flex justify-between items-baseline gap-4">
                <dt className="font-semibold text-[16px] text-[#111111]">Estimated total</dt>
                <dd className="font-display text-[26px] font-bold text-[#111111] tabular-nums">
                  {formatMoney(total, currency)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-[13px] text-[#55585C] leading-relaxed">
              {countryConfig.customsNote} Delivery estimate: {SITE_CONFIG.processingTime}{' '}
              processing + {countryConfig.deliveryRangeLabel}.
            </p>

            {!shipping.isFree && shipping.remainingForFree > 0 && (
              <p className="mt-3 rounded-[14px] bg-[#D4F0FF] px-3.5 py-2.5 text-[13px] font-medium text-[#111111]">
                Add {formatMoney(shipping.remainingForFree, currency)} more for placeholder free
                shipping to {countryConfig.shortLabel}.
              </p>
            )}

            <Link
              to="/checkout"
              className="mt-6 w-full min-h-[52px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[16px] inline-flex items-center justify-center hover:bg-[#222222] transition-colors"
            >
              Proceed to guest checkout
            </Link>

            <p className="mt-3 text-[13px] text-[#55585C] text-center">
              {SITE_CONFIG.paymentNotice} — no card details are collected on this site.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
