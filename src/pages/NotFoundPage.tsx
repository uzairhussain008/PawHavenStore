import { Link } from '../lib/router';
import { getCollections } from '../lib/catalog';

export function NotFoundPage() {
  const collections = getCollections();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <p className="text-[14px] font-semibold text-[#55585C]">Error 404</p>
      <h1 className="mt-2 font-display text-[42px] sm:text-[54px] font-semibold text-[#111111] leading-tight">
        Page not found
      </h1>
      <p className="mt-4 text-[17px] text-[#55585C] leading-relaxed max-w-lg mx-auto">
        The link you followed may have moved or no longer exists. Head back to the storefront or
        browse one of our collections below.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[15px] inline-flex items-center hover:bg-[#222222] transition-colors"
        >
          Back to home
        </Link>
        {collections.map((col) => (
          <Link
            key={col.slug}
            to={`/collections/${col.slug}`}
            className="min-h-[48px] px-5 py-3 rounded-full border border-[#111111]/20 bg-[#F4EEE1] text-[#111111] font-semibold text-[15px] inline-flex items-center hover:border-[#111111] hover:bg-[#FFE500] transition-colors"
          >
            {col.shortName}
          </Link>
        ))}
        <Link
          to="/guides"
          className="min-h-[48px] px-5 py-3 rounded-full border border-[#111111]/20 bg-[#F4EEE1] text-[#111111] font-semibold text-[15px] inline-flex items-center hover:border-[#111111] hover:bg-[#FFE500] transition-colors"
        >
          Care guides
        </Link>
      </div>
    </div>
  );
}
