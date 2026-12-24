import { Link, useRouter } from '../lib/router';
import { COLLECTION_MAP } from '../data/collections';
import { formatMoney } from '../lib/currency';
import { useStore } from '../context/StoreContext';
import type { Product } from '../lib/types';
import { ArchImage, BundleArchImage } from './ArchImage';
import { BuyNowPill } from './PawButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { currency, addToCart } = useStore();
  const { navigate } = useRouter();
  const collection = COLLECTION_MAP[product.category];
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const firstInStockVariant = product.variants.find((v) => v.inStock);

  const handleBuyNow = () => {
    if (product.isBundle || !firstInStockVariant) {
      navigate(`/products/${product.slug}`);
      return;
    }
    addToCart({
      slug: product.slug,
      name: product.name,
      variantId: firstInStockVariant.id,
      variantLabel: firstInStockVariant.label,
      image: primaryImage?.src || '',
      imageAlt: primaryImage?.alt || product.name,
      quantity: 1,
      prices: product.prices,
    });
    navigate('/cart');
  };

  return (
    <article className="group flex flex-col h-full rounded-[26px] bg-[#F4EEE1] p-4 sm:p-5 border border-[#E6E1D6]/80 transition-transform duration-200 ease-out hover:-translate-y-0.5">
      <Link
        to={`/products/${product.slug}`}
        className="block focus-visible:outline-offset-4 rounded-[22px]"
      >
        {product.isBundle && primaryImage && secondaryImage ? (
          <BundleArchImage
            leftSrc={primaryImage.src}
            leftAlt={primaryImage.alt}
            rightSrc={secondaryImage.src}
            rightAlt={secondaryImage.alt}
            showPlaceholderCaption={false}
          />
        ) : (
          <ArchImage
            src={primaryImage?.src || ''}
            alt={primaryImage?.alt || product.name}
            width={primaryImage?.width || 900}
            height={primaryImage?.height || 1200}
            aspectClass="aspect-[4/4]"
            cropClass={primaryImage?.cropClass}
            showPlaceholderCaption={false}
          />
        )}
      </Link>

      <div className="mt-4 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-[12.5px] text-[#55585C]">
          <span>{collection?.shortName}</span>
          {product.isBundle && (
            <>
              <span aria-hidden="true">·</span>
              <span>Bundle</span>
            </>
          )}
          {product.placeholderImage && (
            <>
              <span aria-hidden="true">·</span>
              <span>Placeholder photo</span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-[21px] font-semibold text-[#111111] leading-snug">
          <Link
            to={`/products/${product.slug}`}
            className="hover:underline decoration-[#FFA21A] decoration-2 underline-offset-4"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 text-[14.5px] text-[#55585C] leading-relaxed line-clamp-2">
          {product.shortBenefit}
        </p>

        {/* Pawm-style bold price + compact black Buy now pill button */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-[24px] font-bold text-[#111111] tabular-nums leading-none">
              {formatMoney(product.prices[currency], currency)}
            </div>
            <div className="mt-1 text-[12px] text-[#55585C]">
              {product.placeholderPrice ? 'Placeholder price' : currency}
            </div>
          </div>

          <BuyNowPill
            onClick={handleBuyNow}
            ariaLabel={
              product.isBundle
                ? `Configure ${product.name}`
                : `Buy now ${product.name}`
            }
          >
            {product.isBundle ? 'Configure' : 'Buy now'}
          </BuyNowPill>
        </div>
      </div>
    </article>
  );
}
