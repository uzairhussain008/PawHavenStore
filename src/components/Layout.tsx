import React, { useEffect, useRef, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { COUNTRY_LIST, SITE_CONFIG, type CountryCode } from '../config/site';
import { COLLECTIONS } from '../data/collections';
import { searchCatalog } from '../lib/catalog';
import { formatMoney } from '../lib/currency';
import { Link, useRouter } from '../lib/router';
import { useStore } from '../context/StoreContext';
import { PawIcon, PawPillButton } from './PawButton';

const COOKIE_ACK_KEY = 'pawhaven_cookie_ack_v1';

function BrandMark() {
  return (
    <span className="w-9 h-9 rounded-full bg-[#FFE500] border border-[#111111] text-[#111111] inline-flex items-center justify-center shrink-0">
      <PawIcon className="w-5 h-5" />
    </span>
  );
}

function SearchModal() {
  const { searchOpen, setSearchOpen, currency } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const { products, guides } = searchCatalog(query);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#111111]/45 pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Pawhaven"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl bg-[#FFFFFF] rounded-3xl border border-[#E6E1D6] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#E6E1D6]">
          <Search className="w-5 h-5 text-[#55585C] shrink-0" aria-hidden="true" />
          <label htmlFor="pawhaven-search-input" className="sr-only">
            Search products and guides
          </label>
          <input
            ref={inputRef}
            id="pawhaven-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products or care guides…"
            className="w-full min-h-[44px] bg-transparent text-[16px] text-[#111111] placeholder:text-[#767A7F] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#55585C] hover:bg-[#F4EEE1] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          {products.length === 0 && guides.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-[16px] text-[#55585C]">
                No matches found for &ldquo;{query.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-[15px] font-semibold text-[#111111] underline underline-offset-4 cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <>
              {products.length > 0 && (
                <div>
                  <p className="text-[13px] font-semibold text-[#55585C] mb-3">
                    {query.trim() ? 'Matching products' : 'Browse products'}
                  </p>
                  <ul className="divide-y divide-[#E6E1D6]">
                    {products.map((product) => (
                      <li key={product.slug}>
                        <Link
                          to={`/products/${product.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between gap-4 py-3 hover:text-[#111111] min-h-[48px] group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {product.images[0] && (
                              <img
                                src={product.images[0].src}
                                alt=""
                                width={48}
                                height={48}
                                className="w-12 h-12 object-cover rounded-xl bg-[#F4EEE1] shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-display font-semibold text-[16px] text-[#111111] truncate group-hover:text-[#FFA21A] transition-colors">
                                {product.name}
                              </div>
                              <div className="text-[13px] text-[#55585C] truncate">
                                {product.shortBenefit}
                              </div>
                            </div>
                          </div>
                          <span className="font-display text-[16px] font-semibold text-[#111111] tabular-nums shrink-0">
                            {formatMoney(product.prices[currency], currency)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {guides.length > 0 && (
                <div>
                  <p className="text-[13px] font-semibold text-[#55585C] mb-3">
                    {query.trim() ? 'Matching guides' : 'Practical care guides'}
                  </p>
                  <ul className="divide-y divide-[#E6E1D6]">
                    {guides.map((guide) => (
                      <li key={guide.slug}>
                        <Link
                          to={`/guides/${guide.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block py-3 hover:text-[#FFA21A] min-h-[44px] transition-colors"
                        >
                          <div className="font-display font-semibold text-[16px] text-[#111111]">
                            {guide.title}
                          </div>
                          <div className="text-[14px] text-[#55585C]">{guide.excerpt}</div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CookieNotice() {
  const { hydrated } = useStore();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const ack = window.localStorage.getItem(COOKIE_ACK_KEY);
      if (!ack) setDismissed(false);
    } catch {
      setDismissed(false);
    }
  }, [hydrated]);

  if (dismissed) return null;

  const accept = () => {
    try {
      window.localStorage.setItem(COOKIE_ACK_KEY, '1');
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  return (
    <aside
      aria-label="Essential storage notice"
      className="border-t border-[#E6E1D6] bg-[#FAF7F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px] text-[#111111]">
        <p className="leading-relaxed">
          We use essential browser storage only to remember your cart and country selection. No
          advertising or tracking cookies are used.{' '}
          <Link to="/privacy" className="font-semibold underline underline-offset-4">
            Privacy policy
          </Link>
        </p>
        <button
          type="button"
          onClick={accept}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#111111] text-white font-semibold text-[14px] hover:bg-[#2C2C2C] transition-colors shrink-0 self-start sm:self-center cursor-pointer"
        >
          Understood
        </button>
      </div>
    </aside>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { cartCount, country, setCountry, setSearchOpen, toastMessage, dismissToast } = useStore();
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111111]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[64px] lg:h-[78px] flex items-center justify-between gap-4">
          {/* Brand wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-[23px] font-semibold tracking-[-0.02em] text-[#111111] whitespace-nowrap shrink-0"
          >
            <BrandMark />
            <span>{SITE_CONFIG.businessName}</span>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-[15px] font-medium text-[#33363A]"
          >
            {COLLECTIONS.map((col) => {
              const active = pathname === `/collections/${col.slug}`;
              return (
                <Link
                  key={col.slug}
                  to={`/collections/${col.slug}`}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-[#FFE500] text-[#111111] font-semibold'
                      : 'border-transparent hover:text-[#111111]'
                  }`}
                >
                  {col.shortName}
                </Link>
              );
            })}
            <Link
              to="/guides"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                pathname.startsWith('/guides')
                  ? 'border-[#FFE500] text-[#111111] font-semibold'
                  : 'border-transparent hover:text-[#111111]'
              }`}
            >
              Guides
            </Link>
          </nav>

          {/* Utility controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center">
              <label htmlFor="desktop-country-select" className="sr-only">
                Select shipping country and currency
              </label>
              <select
                id="desktop-country-select"
                value={country}
                onChange={(e) => setCountry(e.target.value as CountryCode)}
                className="min-h-[42px] pl-3.5 pr-8 rounded-full border border-[#D8D3C6] bg-[#FAF7F0] text-[13.5px] font-semibold text-[#111111] hover:border-[#111111] cursor-pointer"
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.shortLabel} · {c.currency}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search store"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F4EEE1] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              className="min-w-[44px] min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-full text-[#111111] hover:bg-[#F4EEE1] transition-colors whitespace-nowrap shrink-0 relative"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span
                className="min-w-[20px] h-5 px-1 rounded-full bg-[#FFE500] text-[#111111] text-[12px] font-bold tabular-nums inline-flex items-center justify-center"
                data-testid="header-cart-count"
              >
                {cartCount}
              </span>
            </Link>

            <div className="hidden xl:block">
              <PawPillButton to="/products/walk-kit" size="sm">
                Shop Walk Kit
              </PawPillButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F4EEE1] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E6E1D6] bg-[#FFFFFF] px-4 py-5 space-y-5 shadow-xl"
          >
            <div className="space-y-1">
              {COLLECTIONS.map((col) => (
                <Link
                  key={col.slug}
                  to={`/collections/${col.slug}`}
                  className="flex items-center min-h-[44px] text-[17px] font-display font-medium text-[#111111]"
                >
                  {col.name}
                </Link>
              ))}
              <Link
                to="/guides"
                className="flex items-center min-h-[44px] text-[17px] font-display font-medium text-[#111111]"
              >
                Guides
              </Link>
            </div>

            <PawPillButton to="/products/walk-kit" className="w-full justify-start">
              Shop Walk Kit bundle
            </PawPillButton>

            <div className="pt-4 border-t border-[#E6E1D6]">
              <label
                htmlFor="mobile-country-select"
                className="block text-[14px] font-semibold text-[#55585C] mb-2"
              >
                Shipping country &amp; currency
              </label>
              <select
                id="mobile-country-select"
                value={country}
                onChange={(e) => setCountry(e.target.value as CountryCode)}
                className="w-full min-h-[44px] px-4 rounded-full border border-[#C9C3B5] bg-[#FAF7F0] text-[15px] font-semibold text-[#111111]"
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label} ({c.currency})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-[#E6E1D6] grid grid-cols-2 gap-y-1 text-[15px] text-[#55585C]">
              <Link to="/track-order" className="min-h-[44px] flex items-center hover:text-[#111111]">
                Track order
              </Link>
              <Link to="/contact" className="min-h-[44px] flex items-center hover:text-[#111111]">
                Contact
              </Link>
              <Link
                to="/shipping-delivery"
                className="min-h-[44px] flex items-center hover:text-[#111111]"
              >
                Shipping &amp; Delivery
              </Link>
              <Link
                to="/returns-refunds"
                className="min-h-[44px] flex items-center hover:text-[#111111]"
              >
                Returns &amp; Refunds
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <CookieNotice />

      <footer className="bg-[#F4EEE1] border-t border-[#E6E1D6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="inline-flex items-center gap-2.5 font-display text-[22px] font-semibold text-[#111111]">
                <BrandMark />
                <span>{SITE_CONFIG.businessName}</span>
              </div>
              <p className="mt-3 text-[15px] text-[#55585C] leading-relaxed max-w-xs">
                {SITE_CONFIG.fulfilmentSummary}
              </p>
              <div className="mt-5">
                <PawPillButton to="/contact" size="sm">
                  Contact us
                </PawPillButton>
              </div>
              <p className="mt-3 text-[13.5px] text-[#55585C]">
                Support:{' '}
                <a
                  href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
                  className="text-[#111111] font-medium underline underline-offset-4 break-words"
                >
                  {SITE_CONFIG.supportEmail}
                </a>
              </p>
            </div>

            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#111111] mb-3">Shop</h2>
              <ul className="space-y-1 text-[15px] text-[#55585C]">
                {COLLECTIONS.map((col) => (
                  <li key={col.slug}>
                    <Link
                      to={`/collections/${col.slug}`}
                      className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                    >
                      {col.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/products/walk-kit"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Walk Kit bundle
                  </Link>
                </li>
                <li>
                  <Link
                    to="/guides"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Care guides
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#111111] mb-3">
                Customer care
              </h2>
              <ul className="space-y-1 text-[15px] text-[#55585C]">
                <li>
                  <Link
                    to="/shipping-delivery"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Shipping &amp; Delivery
                  </Link>
                </li>
                <li>
                  <Link
                    to="/returns-refunds"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Returns &amp; Refunds
                  </Link>
                </li>
                <li>
                  <Link
                    to="/track-order"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Track order
                  </Link>
                </li>
                <li>
                  <Link
                    to="/faq"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#111111] mb-3">
                About &amp; policies
              </h2>
              <ul className="space-y-1 text-[15px] text-[#55585C]">
                <li>
                  <Link
                    to="/about"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    About {SITE_CONFIG.businessName}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="inline-flex items-center min-h-[40px] hover:text-[#111111]"
                  >
                    Terms &amp; conditions
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#DED7C7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13.5px] text-[#55585C]">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.legalName}. Serving UK and USA.
            </p>
            <p>{SITE_CONFIG.pricingNotice}</p>
          </div>
        </div>
      </footer>

      <SearchModal />

      {/* Cart confirmation toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[76px] lg:top-[90px] right-4 z-40 max-w-sm bg-[#111111] text-[#FFFFFF] rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-4 text-[14px]"
        >
          <span>{toastMessage}</span>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/cart"
              onClick={dismissToast}
              className="font-semibold text-[#FFE500] underline underline-offset-4 whitespace-nowrap"
            >
              View cart
            </Link>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="p-1 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
