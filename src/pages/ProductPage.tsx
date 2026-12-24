import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Check, ShoppingBag, Truck } from 'lucide-react';
import { SITE_CONFIG, formatDeliveryEstimateLine } from '../config/site';
import {
  getGuidesForProduct,
  getLiveProductBySlug,
  getRelatedProducts,
} from '../lib/catalog';
import { formatMoney } from '../lib/currency';
import { getRouteSeo } from '../lib/seo';
import { Link, useRouter } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { ArchImage, BundleArchImage } from '../components/ArchImage';
import { Accordion } from '../components/Accordion';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { BuyNowPill, PawPillButton } from '../components/PawButton';
import { NotFoundPage } from './NotFoundPage';

export function ProductPage({ slug }: { slug: string }) {
  const product = getLiveProductBySlug(slug);
  const { currency, countryConfig, addToCart } = useStore();
  const { navigate } = useRouter();

  const leashProduct = useMemo(() => getLiveProductBySlug('rope-leash-set'), []);
  const bottleProduct = useMemo(() => getLiveProductBySlug('portable-travel-water-bottle'), []);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [bundleLeashId, setBundleLeashId] = useState<string>('');
  const [bundleBottleId, setBundleBottleId] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstInStock = product.variants.find((v) => v.inStock) || product.variants[0];
    setSelectedVariantId(firstInStock?.id || '');

    if (product.isBundle) {
      const firstLeash = leashProduct?.variants.find((v) => v.inStock);
      const firstBottle = bottleProduct?.variants.find((v) => v.inStock);
      setBundleLeashId(firstLeash?.id || '');
      setBundleBottleId(firstBottle?.id || '');
    }
    setAddedFeedback(false);
  }, [product, leashProduct, bottleProduct]);

  if (!product) return <NotFoundPage />;

  const seo = getRouteSeo(`/products/${product.slug}`);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const selectedLeash = leashProduct?.variants.find((v) => v.id === bundleLeashId);
  const selectedBottle = bottleProduct?.variants.find((v) => v.id === bundleBottleId);

  const canPurchase = product.isBundle
    ? Boolean(selectedLeash?.inStock && selectedBottle?.inStock)
    : Boolean(selectedVariant?.inStock);

  const relatedProducts = getRelatedProducts(product, 3);
  const relatedGuides = getGuidesForProduct(product);

  const bundleSavings = useMemo(() => {
    if (!product.isBundle || !leashProduct || !bottleProduct) return 0;
    const separateTotal = leashProduct.prices[currency] + bottleProduct.prices[currency];
    return Math.max(0, separateTotal - product.prices[currency]);
  }, [product, leashProduct, bottleProduct, currency]);

  const addSelectedToCart = () => {
    if (!canPurchase || !selectedVariant) return false;

    if (product.isBundle && selectedLeash && selectedBottle) {
      addToCart({
        slug: product.slug,
        name: product.name,
        variantId: selectedVariant.id,
        variantLabel: 'Walk Kit bundle',
        bundleSummary: `Leash: ${selectedLeash.label} + Bottle: ${selectedBottle.label}`,
        image: product.images[0]?.src || '',
        imageAlt: product.images[0]?.alt || product.name,
        quantity: 1,
        prices: product.prices,
      });
    } else {
      addToCart({
        slug: product.slug,
        name: product.name,
        variantId: selectedVariant.id,
        variantLabel: selectedVariant.label,
        image: product.images[0]?.src || '',
        imageAlt: product.images[0]?.alt || product.name,
        quantity: 1,
        prices: product.prices,
      });
    }
    return true;
  };

  const handleAdd = () => {
    if (!addSelectedToCart()) return;
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (!addSelectedToCart()) return;
    navigate('/cart');
  };

  const shippingAccordionItems = [
    {
      question: `Shipping to ${countryConfig.label}`,
      answer: `${SITE_CONFIG.fulfilmentSummary} Processing time: ${SITE_CONFIG.processingTime}. Estimated transit: ${countryConfig.deliveryRangeLabel}. ${countryConfig.customsNote}`,
    },
    {
      question: `${SITE_CONFIG.returnWindowDays}-day returns & refunds`,
      answer: `${SITE_CONFIG.returnConditionRule} ${SITE_CONFIG.returnShippingRule} ${SITE_CONFIG.refundTiming}`,
    },
  ];

  const hasSafetyWarning = product.slug === 'silicone-lick-mat';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:py-12">
      <Breadcrumbs items={seo.breadcrumbs} />

      {/* Contiguous purchase module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* 1. Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-[100px] rounded-[28px] bg-[#F4EEE1] p-4 sm:p-6 border border-[#E6E1D6]">
          {product.isBundle && product.images[0] && product.images[1] ? (
            <BundleArchImage
              leftSrc={product.images[0].src}
              leftAlt={product.images[0].alt}
              rightSrc={product.images[1].src}
              rightAlt={product.images[1].alt}
              priority
              showPlaceholderCaption
            />
          ) : (
            <ArchImage
              src={product.images[0]?.src || ''}
              alt={product.images[0]?.alt || product.name}
              width={product.images[0]?.width || 900}
              height={product.images[0]?.height || 1200}
              aspectClass="aspect-[4/4]"
              cropClass={product.images[0]?.cropClass}
              priority
              showPlaceholderCaption={product.placeholderImage}
              caption={
                product.placeholderImage
                  ? 'Placeholder image — final product photography will replace this image before launch.'
                  : undefined
              }
            />
          )}
        </div>

        {/* 2–6. Title, price, one-line benefit, variants, Add to cart + Buy now, delivery estimate */}
        <div className="lg:col-span-6">
          <h1 className="font-display text-[36px] sm:text-[44px] font-bold tracking-[-0.02em] text-[#111111] leading-tight">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-[32px] font-bold text-[#111111] tabular-nums">
              {formatMoney(product.prices[currency], currency)}
            </span>
            {product.placeholderPrice && (
              <span className="text-[14px] text-[#55585C]">Placeholder price</span>
            )}
            {product.isBundle && bundleSavings > 0 && (
              <span className="text-[14px] font-semibold text-[#B46900]">
                Save {formatMoney(bundleSavings, currency)} vs separate items
              </span>
            )}
          </div>

          <p className="mt-4 text-[17.5px] text-[#55585C] leading-relaxed">{product.shortBenefit}</p>

          {/* Variants or Bundle Mix & Match */}
          <div className="mt-7 pt-6 border-t border-[#E6E1D6]">
            {product.isBundle && leashProduct && bottleProduct ? (
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="bundle-leash-select"
                    className="block text-[15px] font-semibold text-[#111111] mb-2"
                  >
                    1. Choose rope leash set
                  </label>
                  <select
                    id="bundle-leash-select"
                    value={bundleLeashId}
                    onChange={(e) => setBundleLeashId(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-2xl border border-[#C9C3B5] bg-[#FAF7F0] text-[15.5px] text-[#111111]"
                  >
                    {leashProduct.variants.map((v) => (
                      <option key={v.id} value={v.id} disabled={!v.inStock}>
                        {v.label}
                        {!v.inStock ? ' — Out of stock' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bundle-bottle-select"
                    className="block text-[15px] font-semibold text-[#111111] mb-2"
                  >
                    2. Choose travel water bottle
                  </label>
                  <select
                    id="bundle-bottle-select"
                    value={bundleBottleId}
                    onChange={(e) => setBundleBottleId(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-2xl border border-[#C9C3B5] bg-[#FAF7F0] text-[15.5px] text-[#111111]"
                  >
                    {bottleProduct.variants.map((v) => (
                      <option key={v.id} value={v.id} disabled={!v.inStock}>
                        {v.label}
                        {!v.inStock ? ' — Out of stock' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-[15px] font-semibold text-[#111111] mb-3">
                  {product.variants[0]?.optionType || 'Option'}:{' '}
                  <span className="font-normal text-[#55585C]">{selectedVariant?.label}</span>
                </p>
                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Product options">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-full border text-[14.5px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#111111] bg-[#FFE500] text-[#111111]'
                            : 'border-[#D8D3C6] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
                        } ${!variant.inStock ? 'opacity-65 line-through decoration-[#B3362B]' : ''}`}
                      >
                        {variant.label}
                        {!variant.inStock ? ' (Out of stock)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Out-of-stock message */}
            {!canPurchase && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-[#B3362B]/40 bg-[#FAECEA] p-3.5 text-[15px] text-[#B3362B] flex items-start gap-2.5"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  This option is currently out of stock. Please pick another option or{' '}
                  <Link to="/contact" className="underline underline-offset-4 font-semibold">
                    contact us
                  </Link>{' '}
                  for enquiries.
                </span>
              </div>
            )}

            {/* Pawm-style primary Add to cart + Buy now pills */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <PawPillButton
                onClick={handleAdd}
                disabled={!canPurchase}
                className="flex-1 justify-center !min-h-[52px]"
                icon={
                  addedFeedback ? (
                    <Check className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  )
                }
              >
                {addedFeedback
                  ? 'Added to cart'
                  : !canPurchase
                  ? 'Currently out of stock'
                  : `Add to cart — ${formatMoney(product.prices[currency], currency)}`}
              </PawPillButton>

              {canPurchase && (
                <BuyNowPill
                  onClick={handleBuyNow}
                  className="!min-h-[52px] !px-7 !bg-[#F4EEE1] !text-[#111111] !border !border-[#111111] hover:!bg-[#FFE500]"
                >
                  Buy now
                </BuyNowPill>
              )}
            </div>

            {/* Delivery estimate for selected country */}
            <div className="mt-5 rounded-2xl border border-[#E6E1D6] bg-[#FAF7F0] p-4 flex items-start gap-3">
              <span className="w-9 h-9 rounded-full bg-[#FFE500] text-[#111111] inline-flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="text-[14px] text-[#55585C] leading-relaxed">
                <p className="font-semibold text-[#111111]">
                  Delivery estimate to {countryConfig.label}
                </p>
                <p className="mt-0.5">{formatDeliveryEstimateLine(countryConfig.code)}</p>
                <p className="mt-1">{SITE_CONFIG.fulfilmentSummary}</p>
              </div>
            </div>
          </div>

          {/* 7. Key benefits */}
          <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
            <h2 className="font-display text-[26px] font-semibold text-[#111111]">Key benefits</h2>
            <p className="mt-3 text-[16px] text-[#55585C] leading-relaxed">{product.description}</p>
            <ul className="mt-4 space-y-2.5 text-[15.5px] text-[#111111]">
              {product.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FFE500] text-[#111111] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 8. Specs table */}
          <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
            <h2 className="font-display text-[26px] font-semibold text-[#111111] mb-4">
              Specifications
            </h2>
            <div className="overflow-x-auto rounded-2xl bg-[#FAF7F0] border border-[#E6E1D6] px-5">
              <table className="w-full text-left border-collapse text-[15px]">
                <tbody>
                  <tr className="border-b border-[#E6E1D6]">
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-[#111111] w-32 align-top">
                      Material
                    </th>
                    <td className="py-3.5 text-[#55585C]">{product.specs.material}</td>
                  </tr>
                  <tr className="border-b border-[#E6E1D6]">
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-[#111111] align-top">
                      Size
                    </th>
                    <td className="py-3.5 text-[#55585C] tabular-nums">{product.specs.dimensions}</td>
                  </tr>
                  <tr className="border-b border-[#E6E1D6]">
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-[#111111] align-top">
                      Weight
                    </th>
                    <td className="py-3.5 text-[#55585C] tabular-nums">{product.specs.weight}</td>
                  </tr>
                  <tr className="border-b border-[#E6E1D6]">
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-[#111111] align-top">
                      Care
                    </th>
                    <td className="py-3.5 text-[#55585C]">{product.specs.care}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-3.5 pr-4 font-semibold text-[#111111] align-top">
                      Included
                    </th>
                    <td className="py-3.5 text-[#55585C]">{product.specs.included}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 9. Size guide where relevant */}
          {product.sizeGuide && (
            <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
              <h2 className="font-display text-[26px] font-semibold text-[#111111]">
                {product.sizeGuide.heading}
              </h2>
              <p className="mt-2 text-[15px] text-[#55585C]">{product.sizeGuide.intro}</p>
              <div className="mt-4 overflow-x-auto border-t border-[#E6E1D6]">
                <table className="w-full text-left border-collapse text-[15px]">
                  <thead>
                    <tr className="border-b border-[#E6E1D6] text-[#111111]">
                      <th scope="col" className="py-2.5 pr-4 font-semibold">Option</th>
                      <th scope="col" className="py-2.5 pr-4 font-semibold">Best for</th>
                      <th scope="col" className="py-2.5 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.sizeGuide.rows.map((row) => (
                      <tr key={row.option} className="border-b border-[#E6E1D6] text-[#55585C]">
                        <td className="py-3 pr-4 font-medium text-[#111111] tabular-nums whitespace-nowrap">
                          {row.option}
                        </td>
                        <td className="py-3 pr-4">{row.bestFor}</td>
                        <td className="py-3">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 10. Care and safety notes */}
          <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
            <h2 className="font-display text-[26px] font-semibold text-[#111111]">
              Care &amp; safety notes
            </h2>
            <ul className="mt-4 space-y-2.5 text-[15.5px] text-[#55585C] list-disc pl-5">
              {product.careAndSafety.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            {hasSafetyWarning && (
              <div className="mt-5 rounded-2xl border border-[#B3362B]/35 bg-[#FAECEA] p-4 text-[15px] text-[#111111]">
                <strong className="text-[#B3362B]">Ingredient safety reminder:</strong> Always
                verify spreads before serving. Xylitol (birch sugar) is toxic to dogs. Read our{' '}
                <Link
                  to="/guides/how-to-use-a-lick-mat-safely"
                  className="font-semibold underline underline-offset-4"
                >
                  safe lick mat guide
                </Link>{' '}
                before first use.
              </div>
            )}
          </section>

          {/* 11. FAQ accordion */}
          {product.faq.length > 0 && (
            <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
              <h2 className="font-display text-[26px] font-semibold text-[#111111] mb-4">
                Product FAQ
              </h2>
              <Accordion items={product.faq} defaultOpenIndex={0} />
            </section>
          )}

          {/* 12. Shipping & returns accordion */}
          <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
            <h2 className="font-display text-[26px] font-semibold text-[#111111] mb-4">
              Shipping &amp; returns
            </h2>
            <Accordion items={shippingAccordionItems} />
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold">
              <Link to="/shipping-delivery" className="text-[#111111] underline underline-offset-4">
                Full shipping policy
              </Link>
              <Link to="/returns-refunds" className="text-[#111111] underline underline-offset-4">
                Full returns policy
              </Link>
            </div>
          </section>

          {/* Related guide links */}
          {relatedGuides.length > 0 && (
            <section className="mt-10 pt-8 border-t border-[#E6E1D6]">
              <h2 className="font-display text-[19px] font-semibold text-[#111111] mb-3">
                Helpful reading
              </h2>
              <ul className="space-y-2">
                {relatedGuides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      to={`/guides/${guide.slug}`}
                      className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#111111] hover:text-[#FFA21A] underline underline-offset-4 min-h-[40px]"
                    >
                      <span>{guide.title}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* 13. Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E6E1D6]">
          <h2 className="font-display text-[32px] font-semibold text-[#111111] mb-8">
            Related products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile Buy bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-[#FFFFFF]/95 backdrop-blur-sm border-t border-[#E6E1D6] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12.5px] text-[#55585C] truncate">{product.name}</div>
          <div className="font-display text-[20px] font-bold text-[#111111] tabular-nums leading-tight">
            {formatMoney(product.prices[currency], currency)}
          </div>
        </div>
        <BuyNowPill onClick={handleAdd} disabled={!canPurchase}>
          {!canPurchase ? 'Out of stock' : addedFeedback ? 'Added' : 'Add to cart'}
        </BuyNowPill>
      </div>
    </div>
  );
}
