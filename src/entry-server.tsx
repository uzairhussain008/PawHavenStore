import { renderToString } from 'react-dom/server';
import { StoreProvider } from './context/StoreContext';
import { RouterProvider, matchRoute } from './lib/router';
import { getRouteSeo, getAllPrerenderPaths, getStaticIndexablePaths } from './lib/seo';
import { Layout } from './components/Layout';

// Eager imports for deterministic synchronous static prerendering
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductPage } from './pages/ProductPage';
import { GuidesIndexPage } from './pages/GuidesIndexPage';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { ShippingPage } from './pages/ShippingPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage } from './pages/AboutPage';
import { FaqPage } from './pages/FaqPage';
import { NotFoundPage } from './pages/NotFoundPage';

function StaticActiveRoute({ path }: { path: string }) {
  const route = matchRoute(path);
  switch (route.type) {
    case 'home':
      return <HomePage />;
    case 'collection':
      return <CollectionPage slug={route.slug} />;
    case 'product':
      return <ProductPage slug={route.slug} />;
    case 'guides':
      return <GuidesIndexPage />;
    case 'guide':
      return <GuideDetailPage slug={route.slug} />;
    case 'cart':
      return <CartPage />;
    case 'checkout':
      return <CheckoutPage />;
    case 'order-confirmation':
      return <OrderConfirmationPage />;
    case 'track-order':
      return <TrackOrderPage />;
    case 'shipping-delivery':
      return <ShippingPage />;
    case 'returns-refunds':
      return <ReturnsPage />;
    case 'privacy':
      return <PrivacyPage />;
    case 'terms':
      return <TermsPage />;
    case 'contact':
      return <ContactPage />;
    case 'about':
      return <AboutPage />;
    case 'faq':
      return <FaqPage />;
    default:
      return <NotFoundPage />;
  }
}

export function renderRoute(path: string) {
  const seo = getRouteSeo(path);
  const html = renderToString(
    <RouterProvider initialPath={path}>
      <StoreProvider>
        <Layout>
          <StaticActiveRoute path={path} />
        </Layout>
      </StoreProvider>
    </RouterProvider>
  );
  return { html, seo };
}

export { getAllPrerenderPaths, getStaticIndexablePaths };
