import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Package, ShieldCheck, Truck } from 'lucide-react';
import { SITE_CONFIG, formatDeliveryEstimateLine } from '../config/site';
import { getAllGuides, getCollections, getLiveProductBySlug, getLiveProducts } from '../lib/catalog';
import { formatMoney } from '../lib/currency';
import { Link, useRouter } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BuyNowPill, HeroSparkAccent, PawPillButton } from '../components/PawButton';

const HERO_IMAGE = '/src/assets/images/hero_pawhaven_1798110382542.jpg';

export function HomePage() {
  const { currency, countryConfig, addToCart } = useStore();
  const { navigate } = useRouter();
  const collections = getCollections();
  const allLiveProducts = getLiveProducts();
  const standaloneProducts = allLiveProducts.filter((p) => !p.isBundle);
  const walkKit = getLiveProductBySlug('walk-kit');
  const guides = getAllGuides();

  const [featuredIndex, setFeaturedIndex] = useState(0);
  const featuredProduct = standaloneProducts[featuredIndex] || standaloneProducts[0];

  const handleFeaturedPrev = () => {
    setFeaturedIndex((prev) => (prev - 1 + standaloneProducts.length) % standaloneProducts.length);
  };

  const handleFeaturedNext = () => {
    setFeaturedIndex((prev) => (prev + 1) % standaloneProducts.length);
  };

  const handleFeaturedBuyNow = () => {
    if (!featuredProduct) return;
    const firstVariant = featuredProduct.variants.find((v) => v.inStock);
    if (!firstVariant) {
      navigate(`/products/${featuredProduct.slug}`);
      return;
    }
    addToCart({
      slug: featuredProduct.slug,
      name: featuredProduct.name,
      variantId: firstVariant.id,
      variantLabel: firstVariant.label,
      image: featuredProduct.images[0]?.src || '',
      imageAlt: featuredProduct.images[0]?.alt || featuredProduct.name,
      quantity: 1,
      prices: featuredProduct.prices,
    });
    navigate('/cart');
  };

  return (
    <div>
      {/* Pawm-inspired centered bright hero with amber highlight word & floating Buy now product card */}
      <section className="pawm-hero-backdrop border-b border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="font-display text-[clamp(2.6rem,6vw,4.8rem)] font-bold tracking-[-0.03em] text-[#111111] leading-[1.04] flex items-center justify-center gap-3 sm:gap-5">
              <HeroSparkAccent />
              <span>
                Simple pet <span className="text-[#FFA21A]">care</span>
              </span>
              <HeroSparkAccent flip />
            </h1>
            <p className="mt-4 text-[17px] sm:text-[18px] text-[#55585C] leading-relaxed max-w-[54ch] mx-auto">
              Practical feeding, walking, and home essentials for dogs and cats in the UK and
              USA—with honest delivery times, clear dimensions, and zero gimmicks.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-4">
              <PawPillButton to="/collections/walk-travel" variant="outline">
                Shop essentials
              </PawPillButton>
              <Link
                to="/guides"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#111111] hover:text-[#FFA21A] transition-colors"
              >
                <span>Read care guides</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 text-[13.5px] text-[#55585C]">
              Estimated delivery to {countryConfig.label}:{' '}
              {formatDeliveryEstimateLine(countryConfig.code)}.
            </p>
          </div>

          {/* Hero visual + floating Pawm-style Buy now product switcher card */}
          <div className="mt-10 relative max-w-6xl mx-auto">
            <figure className="m-0">
              <div className="w-full aspect-[16/9] sm:aspect-[21/9] rounded-[28px] overflow-hidden border border-[#E6E1D6] bg-[#EDE6D6]">
                <img
                  src={HERO_IMAGE}
                  alt="Golden-coated dog resting calmly on a woven rug in a sunlit entryway beside a green rope leash and ceramic bowl (placeholder image)"
                  width={1408}
                  height={792}
                  loading="eager"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-2.5 text-[13px] text-[#55585C]">
                Placeholder editorial image · Final product photography pending
              </figcaption>
            </figure>

            {/* Floating Pawm mini product card (docked neatly on mobile, overlaid bottom-right on desktop) */}
            {featuredProduct && (
              <div className="mt-4 md:mt-0 md:absolute md:bottom-11 md:right-6 w-full md:w-[360px] rounded-[24px] bg-[#FFFFFF] border border-[#E6E1D6] shadow-xl p-3.5 sm:p-4">
                <div className="flex items-center gap-4">
                  <Link
                    to={`/products/${featuredProduct.slug}`}
                    className="w-[104px] h-[104px] rounded-[18px] overflow-hidden bg-[#F4EEE1] shrink-0 border border-[#E6E1D6]"
                  >
                    {featuredProduct.images[0] && (
                      <img
                        src={featuredProduct.images[0].src}
                        alt={featuredProduct.images[0].alt}
                        width={208}
                        height={208}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${featuredProduct.slug}`}
                      className="font-display font-semibold text-[16px] text-[#111111] leading-snug line-clamp-2 hover:text-[#FFA21A] transition-colors"
                    >
                      {featuredProduct.name}
                    </Link>
                    <div className="mt-1 font-display text-[22px] font-bold text-[#111111] tabular-nums leading-tight">
                      {formatMoney(featuredProduct.prices[currency], currency)}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <BuyNowPill
                        onClick={handleFeaturedBuyNow}
                        className="!min-h-[40px] !px-4 !py-1.5 !text-[13.5px]"
                      >
                        Buy now
                      </BuyNowPill>
                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={handleFeaturedPrev}
                          aria-label="Previous featured product"
                          className="w-9 h-9 rounded-full border border-[#D8D3C6] bg-[#FFFFFF] text-[#111111] hover:bg-[#F4EEE1] inline-flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={handleFeaturedNext}
                          aria-label="Next featured product"
                          className="w-9 h-9 rounded-full bg-[#111111] text-[#FFFFFF] hover:bg-[#2C2C2C] inline-flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Clean horizontal commitment row inspired by Pawm's icon ribbon */}
      <section aria-label="Store commitments" className="bg-[#FFFFFF] border-b border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Truck, label: 'Overseas warehouse dispatch' },
            { icon: ShieldCheck, label: `${SITE_CONFIG.returnWindowDays}-day return window` },
            { icon: Package, label: 'Dimensions in cm & inches' },
            { icon: Check, label: 'UK (GBP) & USA (USD)' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3 text-[15px] font-semibold text-[#111111]">
              <span className="w-9 h-9 rounded-full bg-[#F4EEE1] text-[#111111] inline-flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Products section on clean white canvas with Pawm cream rounded cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[13.5px] font-semibold text-[#111111] mb-2">Shop essentials</p>
            <h2 className="font-display text-[34px] sm:text-[44px] font-semibold text-[#111111] leading-[1.08]">
              Everyday gear for happy pets.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {collections.map((col) => (
              <Link
                key={col.slug}
                to={`/collections/${col.slug}`}
                className="min-h-[42px] px-4 py-2 rounded-full border border-[#D8D3C6] bg-[#FAF7F0] text-[14px] font-semibold text-[#111111] hover:border-[#111111] transition-colors whitespace-nowrap inline-flex items-center"
              >
                {col.shortName}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {standaloneProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
          {walkKit && <ProductCard product={walkKit} />}
        </div>
      </section>

      {/* Pawm-inspired cream two-card highlight band (honest Walk Kit + soft sky-blue store promises card) */}
      <section className="bg-[#F4EEE1] border-y border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <p className="text-[13.5px] font-semibold text-[#111111] mb-2">Honest by design</p>
            <h2 className="font-display text-[32px] sm:text-[40px] font-semibold text-[#111111]">
              Straightforward pet essentials,{' '}
              <span className="text-[#6E685C]">without exaggerated claims.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left card: Walk Kit pairing */}
            {walkKit && walkKit.images[0] && walkKit.images[1] && (
              <div className="lg:col-span-7 rounded-[28px] bg-[#FFFFFF] border border-[#E6E1D6] p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center">
                <div className="grid grid-cols-2 gap-2.5 w-full sm:w-[270px] shrink-0">
                  <img
                    src={walkKit.images[0].src}
                    alt={walkKit.images[0].alt}
                    width={240}
                    height={300}
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover rounded-[18px] bg-[#F4EEE1]"
                  />
                  <img
                    src={walkKit.images[1].src}
                    alt={walkKit.images[1].alt}
                    width={240}
                    height={300}
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover rounded-[18px] bg-[#F4EEE1]"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-[28px] font-semibold text-[#111111]">
                    Mix &amp; match Walk Kit
                  </h3>
                  <p className="mt-2.5 text-[15.5px] text-[#55585C] leading-relaxed">
                    Pair our braided rope leash set with our portable travel water bottle in any
                    in-stock colours and lengths.
                  </p>
                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="font-display text-[28px] font-bold text-[#111111] tabular-nums">
                      {formatMoney(walkKit.prices[currency], currency)}
                    </span>
                    <span className="text-[13px] text-[#55585C]">Placeholder bundle price</span>
                  </div>
                  <div className="mt-5">
                    <PawPillButton to="/products/walk-kit">
                      Configure Walk Kit
                    </PawPillButton>
                  </div>
                </div>
              </div>
            )}

            {/* Right card: Pawm signature soft sky-blue highlights box */}
            <div className="lg:col-span-5 rounded-[28px] bg-[#D4F0FF] border border-[#BDE2F7] p-6 sm:p-7 flex flex-col">
              <h3 className="font-display text-[24px] font-semibold text-[#111111]">
                What to expect
              </h3>
              <div className="mt-5 rounded-[20px] bg-[#FFFFFF] p-5 space-y-4 flex-1">
                <div className="pb-3.5 border-b border-[#EFECE4]">
                  <p className="font-semibold text-[15px] text-[#111111]">
                    Honest shipping timelines
                  </p>
                  <p className="mt-0.5 text-[14px] text-[#55585C]">
                    {SITE_CONFIG.fulfilmentSummary}
                  </p>
                </div>
                <div className="pb-3.5 border-b border-[#EFECE4]">
                  <p className="font-semibold text-[15px] text-[#111111]">
                    Supervision &amp; safety notes
                  </p>
                  <p className="mt-0.5 text-[14px] text-[#55585C]">
                    Every feeding enrichment item lists safe spread checks and supervision guidance.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[15px] text-[#111111]">
                    No fake reviews or timers
                  </p>
                  <p className="mt-0.5 text-[14px] text-[#55585C]">
                    Placeholder prices, images, and draft guides are labelled openly until launch.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Practical care guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[13.5px] font-semibold text-[#111111] mb-2">Care guides</p>
            <h2 className="font-display text-[32px] sm:text-[42px] font-semibold text-[#111111]">
              Helpful tips for everyday care.
            </h2>
          </div>
          <PawPillButton to="/guides" variant="outline" size="sm">
            View all guides
          </PawPillButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {guides.map((guide) => (
            <article
              key={guide.slug}
              className="rounded-[26px] bg-[#FAF7F0] border border-[#E6E1D6] p-6 flex flex-col h-full"
            >
              <div className="text-[13px] text-[#55585C] flex items-center gap-2">
                <span>{guide.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.statusLabel}</span>
              </div>
              <h3 className="mt-2.5 font-display text-[22px] font-semibold text-[#111111] leading-snug">
                <Link to={`/guides/${guide.slug}`} className="hover:text-[#FFA21A] transition-colors">
                  {guide.title}
                </Link>
              </h3>
              <p className="mt-2.5 text-[15px] text-[#55585C] leading-relaxed flex-1">
                {guide.excerpt}
              </p>
              <div className="mt-5">
                <PawPillButton to={`/guides/${guide.slug}`} variant="outline" size="sm">
                  Read guide
                </PawPillButton>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
