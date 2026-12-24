import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { normalizePathname } from './seo';
import { getCollectionBySlug, getGuideBySlug, getLiveProductBySlug } from './catalog';
import type { CollectionSlug } from './types';

export type MatchedRoute =
  | { type: 'home'; path: string }
  | { type: 'collection'; path: string; slug: CollectionSlug }
  | { type: 'product'; path: string; slug: string }
  | { type: 'guides'; path: string }
  | { type: 'guide'; path: string; slug: string }
  | { type: 'cart'; path: string }
  | { type: 'checkout'; path: string }
  | { type: 'order-confirmation'; path: string }
  | { type: 'track-order'; path: string }
  | { type: 'shipping-delivery'; path: string }
  | { type: 'returns-refunds'; path: string }
  | { type: 'privacy'; path: string }
  | { type: 'terms'; path: string }
  | { type: 'contact'; path: string }
  | { type: 'about'; path: string }
  | { type: 'faq'; path: string }
  | { type: 'not-found'; path: string };

export function matchRoute(rawPath: string): MatchedRoute {
  const path = normalizePathname(rawPath);

  if (path === '/') return { type: 'home', path };
  if (path === '/guides') return { type: 'guides', path };
  if (path === '/cart') return { type: 'cart', path };
  if (path === '/checkout') return { type: 'checkout', path };
  if (path === '/order-confirmation') return { type: 'order-confirmation', path };
  if (path === '/track-order') return { type: 'track-order', path };
  if (path === '/shipping-delivery') return { type: 'shipping-delivery', path };
  if (path === '/returns-refunds') return { type: 'returns-refunds', path };
  if (path === '/privacy') return { type: 'privacy', path };
  if (path === '/terms') return { type: 'terms', path };
  if (path === '/contact') return { type: 'contact', path };
  if (path === '/about') return { type: 'about', path };
  if (path === '/faq') return { type: 'faq', path };

  if (path.startsWith('/collections/')) {
    const slug = path.slice('/collections/'.length);
    const col = getCollectionBySlug(slug);
    if (col) return { type: 'collection', path, slug: col.slug };
    return { type: 'not-found', path };
  }

  if (path.startsWith('/products/')) {
    const slug = path.slice('/products/'.length);
    const product = getLiveProductBySlug(slug);
    if (product) return { type: 'product', path, slug: product.slug };
    return { type: 'not-found', path };
  }

  if (path.startsWith('/guides/')) {
    const slug = path.slice('/guides/'.length);
    const guide = getGuideBySlug(slug);
    if (guide) return { type: 'guide', path, slug: guide.slug };
    return { type: 'not-found', path };
  }

  return { type: 'not-found', path };
}

interface RouterContextValue {
  pathname: string;
  route: MatchedRoute;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  route: { type: 'home', path: '/' },
  navigate: () => {},
});

export function RouterProvider({
  children,
  initialPath,
}: {
  children: React.ReactNode;
  initialPath?: string;
}) {
  const [pathname, setPathname] = useState<string>(() => {
    if (initialPath) return normalizePathname(initialPath);
    if (typeof window !== 'undefined') return normalizePathname(window.location.pathname);
    return '/';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePop = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const next = normalizePathname(to);
    if (typeof window !== 'undefined') {
      if (options?.replace) {
        window.history.replaceState(null, '', next);
      } else if (next !== normalizePathname(window.location.pathname)) {
        window.history.pushState(null, '', next);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setPathname(next);
  }, []);

  const route = useMemo(() => matchRoute(pathname), [pathname]);

  const value = useMemo(() => ({ pathname, route, navigate }), [pathname, route, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export function Link({ to, replace, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank' ||
      to.startsWith('http') ||
      to.startsWith('mailto:') ||
      to.startsWith('tel:')
    ) {
      return;
    }
    event.preventDefault();
    navigate(to, { replace });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
