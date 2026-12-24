import { useState } from 'react';
import { Package } from 'lucide-react';

interface ArchImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  aspectClass?: string;
  cropClass?: string;
  priority?: boolean;
  showPlaceholderCaption?: boolean;
  caption?: string;
  className?: string;
}

export function ArchImage({
  src,
  alt,
  width = 900,
  height = 1200,
  aspectClass = 'aspect-[3/4]',
  cropClass = 'object-center',
  priority = false,
  showPlaceholderCaption = false,
  caption,
  className = '',
}: ArchImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`m-0 ${className}`}>
      <div className={`arch-frame relative w-full ${aspectClass} border border-[#E6E1D6]`}>
        {!failed && src ? (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover ${cropClass}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#EDE6D6] text-[#55585C]">
            <Package className="w-8 h-8 stroke-[1.5]" aria-hidden="true" />
            <span className="text-sm font-medium">{alt || 'Product image unavailable'}</span>
          </div>
        )}
      </div>
      {(showPlaceholderCaption || caption) && (
        <figcaption className="mt-2.5 text-[13px] text-[#55585C] leading-snug">
          {caption ?? 'Placeholder image'}
        </figcaption>
      )}
    </figure>
  );
}

/** Diptych rounded frame for the Walk Kit bundle reusing both product photos cleanly */
export function BundleArchImage({
  leftSrc,
  leftAlt,
  rightSrc,
  rightAlt,
  aspectClass = 'aspect-[4/4]',
  priority = false,
  showPlaceholderCaption = false,
}: {
  leftSrc: string;
  leftAlt: string;
  rightSrc: string;
  rightAlt: string;
  aspectClass?: string;
  priority?: boolean;
  showPlaceholderCaption?: boolean;
}) {
  const [leftFailed, setLeftFailed] = useState(false);
  const [rightFailed, setRightFailed] = useState(false);

  return (
    <figure className="m-0">
      <div className={`arch-frame relative w-full ${aspectClass} border border-[#E6E1D6] grid grid-cols-2 gap-0.5 bg-[#E6E1D6]`}>
        <div className="relative h-full w-full overflow-hidden bg-[#EDE6D6]">
          {!leftFailed ? (
            <img
              src={leftSrc}
              alt={leftAlt}
              width={450}
              height={900}
              loading={priority ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setLeftFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#55585C]">
              <Package className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="relative h-full w-full overflow-hidden bg-[#EDE6D6]">
          {!rightFailed ? (
            <img
              src={rightSrc}
              alt={rightAlt}
              width={450}
              height={900}
              loading={priority ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setRightFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#55585C]">
              <Package className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
      {showPlaceholderCaption && (
        <figcaption className="mt-2.5 text-[13px] text-[#55585C] leading-snug">
          Placeholder images · Leash &amp; bottle bundle
        </figcaption>
      )}
    </figure>
  );
}
