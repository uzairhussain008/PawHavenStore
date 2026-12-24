import { Suspense, lazy } from 'react';
import { StoreProvider } from './context/StoreContext';
import { RouterProvider, useRouter } from './lib/router';
import { Layout } from './components/Layout';
import { SeoHead } from './components/SeoHead';

// Route-level code splitting for client navigation
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CollectionPage = lazy(() =>
  import('./pages/CollectionPage').then((m) => ({ default: m.CollectionPage }))
);
const ProductPage = lazy(() =>
  import('./pages/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const GuidesIndexPage = lazy(() =>
  import('./pages/GuidesIndexPage').then((m) => ({ default: m.GuidesIndexPage }))
);
const GuideDetailPage = lazy(() =>
  import('./pages/GuideDetailPage').then((m) => ({ default: m.GuideDetailPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const ShippingPage = lazy(() =>
  import('./pages/ShippingPage').then((m) => ({ default: m.ShippingPage }))
);
const ReturnsPage = lazy(() =>
  import('./pages/ReturnsPage').then((m) => ({ default: m.ReturnsPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-[#55585C] text-[16px]">
      Loading page…
    </div>
  );
}

function ActiveRoute() {
  const { route } = useRouter();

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

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <SeoHead />
        <Layout>
          <Suspense fallback={<RouteLoadingFallback />}>
            <ActiveRoute />
          </Suspense>
        </Layout>
      </StoreProvider>
    </RouterProvider>
  );
}
