import test from 'node:test';
import assert from 'node:assert/strict';
import { addToCart, getCartCount, getCartSubtotal, parseStoredCart, removeFromCart, updateCartQuantity } from './cart';
import { calculateShipping, formatMoney } from './currency';
import { getAllRawProductsForTesting, getLiveProductBySlug, getLiveProducts, searchCatalog } from './catalog';
import { getAllPrerenderPaths, getRouteSeo, getStaticIndexablePaths } from './seo';
import { matchRoute } from './router';
import { validateCheckoutCustomer } from './checkout';
import { SITE_CONFIG } from '../config/site';

const sampleItem = {
  slug: 'silicone-lick-mat',
  name: 'Silicone lick mat',
  variantId: 'lick-mat-sage',
  variantLabel: 'Sage Green',
  image: '/src/assets/images/product_lick_mat_1798110382728.jpg',
  imageAlt: 'Silicone lick mat',
  quantity: 1,
  prices: { GBP: 12, USD: 15 },
};

test('only live products appear on storefront, search, and sitemap', () => {
  const all = getAllRawProductsForTesting();
  const live = getLiveProducts();
  assert.ok(all.some((p) => p.status === 'hidden'), 'test fixture includes hidden product');
  assert.ok(live.every((p) => p.status === 'live'));
  assert.equal(getLiveProductBySlug('draft-ceramic-bowl'), undefined);

  const search = searchCatalog('ceramic');
  assert.equal(search.products.length, 0);

  const sitemapPaths = getStaticIndexablePaths();
  assert.ok(!sitemapPaths.includes('/products/draft-ceramic-bowl'));
  assert.ok(sitemapPaths.includes('/products/silicone-lick-mat'));
  assert.ok(sitemapPaths.includes('/products/walk-kit'));
});

test('no public product copy mentions dropshipping or supplier names', () => {
  const live = getLiveProducts();
  for (const product of live) {
    const blob = JSON.stringify(product).toLowerCase();
    assert.ok(!blob.includes('dropship'), `${product.slug} must not mention dropshipping`);
    assert.ok(!blob.includes('aliexpress'), `${product.slug} must not name suppliers`);
    assert.ok(!blob.includes('cj dropshipping'), `${product.slug} must not name suppliers`);
  }
});

test('currency formatting and shipping thresholds work per country', () => {
  assert.equal(formatMoney(12, 'GBP'), '£12');
  assert.equal(formatMoney(19.5, 'USD'), '$19.50');

  const ukPaid = calculateShipping(40, 'UK');
  assert.equal(ukPaid.isFree, false);
  assert.equal(ukPaid.amount, SITE_CONFIG.countries.UK.shippingPlaceholder);

  const ukFree = calculateShipping(SITE_CONFIG.countries.UK.freeShippingThresholdPlaceholder, 'UK');
  assert.equal(ukFree.isFree, true);
  assert.equal(ukFree.amount, 0);
});

test('cart add, merge, update, remove, and parse behave reliably', () => {
  let cart = addToCart([], sampleItem);
  assert.equal(getCartCount(cart), 1);

  cart = addToCart(cart, { ...sampleItem, quantity: 2 });
  assert.equal(cart.length, 1);
  assert.equal(getCartCount(cart), 3);
  assert.equal(getCartSubtotal(cart, 'GBP'), 36);

  cart = updateCartQuantity(cart, cart[0].key, 5);
  assert.equal(getCartCount(cart), 5);

  const restored = parseStoredCart(JSON.stringify(cart));
  assert.equal(restored.length, 1);
  assert.equal(restored[0].quantity, 5);

  assert.deepEqual(parseStoredCart('{not-json'), []);

  cart = removeFromCart(cart, cart[0].key);
  assert.equal(cart.length, 0);
});

test('bundle selections create distinct cart keys', () => {
  let cart = addToCart([], {
    ...sampleItem,
    slug: 'walk-kit',
    name: 'Walk Kit',
    variantId: 'walk-kit-default',
    bundleSummary: 'Forest 150 + Sand 350',
  });
  cart = addToCart(cart, {
    ...sampleItem,
    slug: 'walk-kit',
    name: 'Walk Kit',
    variantId: 'walk-kit-default',
    bundleSummary: 'Sand 150 + Forest 550',
  });
  assert.equal(cart.length, 2);
});

test('SEO metadata respects title/description limits, noindex, and no fake ratings', () => {
  for (const path of getAllPrerenderPaths()) {
    const seo = getRouteSeo(path);
    assert.ok(seo.title.length > 0 && seo.title.length <= 60, `Title length for ${path}: ${seo.title.length}`);
    assert.ok(
      seo.description.length > 0 && seo.description.length <= 155,
      `Desc length for ${path}: ${seo.description.length}`
    );
    assert.ok(seo.canonicalUrl.startsWith(SITE_CONFIG.SITE_URL), `Canonical for ${path}`);

    const ldBlob = JSON.stringify(seo.jsonLd);
    assert.ok(!ldBlob.includes('aggregateRating'), `No fake ratings allowed on ${path}`);
  }

  for (const noindexPath of ['/cart', '/checkout', '/order-confirmation', '/track-order', '/404']) {
    assert.equal(getRouteSeo(noindexPath).robots, 'noindex, follow', `${noindexPath} must be noindex`);
  }
});

test('route matcher resolves static, dynamic, hidden product, and 404 routes', () => {
  assert.equal(matchRoute('/').type, 'home');
  assert.equal(matchRoute('/collections/walk-travel').type, 'collection');
  assert.equal(matchRoute('/products/rope-leash-set').type, 'product');
  assert.equal(matchRoute('/products/draft-ceramic-bowl').type, 'not-found');
  assert.equal(matchRoute('/guides/how-to-use-a-lick-mat-safely').type, 'guide');
  assert.equal(matchRoute('/non-existent-page').type, 'not-found');
});

test('checkout validation catches empty required fields', () => {
  const errors = validateCheckoutCustomer({
    email: 'bad',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    region: '',
    postalCode: '',
    country: 'UK',
  });
  assert.ok(errors.email);
  assert.ok(errors.fullName);
  assert.ok(errors.addressLine1);
  assert.ok(errors.city);
  assert.ok(errors.postalCode);
});
