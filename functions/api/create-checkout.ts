/**
 * Cloudflare Pages Function stub: POST /api/create-checkout
 *
 * Intentionally does NOT collect card data or simulate a completed payment.
 * Ready to connect to Safepay hosted checkout once merchant credentials and
 * webhook signing secrets are configured in Cloudflare Pages environment vars.
 *
 * Expected Cloudflare environment bindings when live (never in front-end code):
 * - SAFEPAY_ENVIRONMENT: "sandbox" | "production"
 * - SAFEPAY_API_KEY: server-side merchant public/tracker API key
 * - SAFEPAY_SECRET_KEY: server-side signing secret
 * - SITE_URL: canonical storefront origin for success/cancel return URLs
 */

interface PagesContext {
  request: Request;
  env: Record<string, string | undefined>;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export async function onRequestPost(context: PagesContext): Promise<Response> {
  let payload: unknown = null;
  try {
    payload = await context.request.json();
  } catch {
    return new Response(
      JSON.stringify({
        status: 'error',
        message: 'Invalid JSON request payload.',
      }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  // Basic request shape check without storing or echoing personal data
  const hasItems =
    typeof payload === 'object' &&
    payload !== null &&
    Array.isArray((payload as { items?: unknown }).items) &&
    (payload as { items: unknown[] }).items.length > 0;

  if (!hasItems) {
    return new Response(
      JSON.stringify({
        status: 'error',
        message: 'Cart must contain at least one item.',
      }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  // TODO(safepay): When merchant keys are configured:
  // 1. Re-fetch authoritative product prices server-side from data/products.json (never trust client totals).
  // 2. Create a Safepay checkout tracker session via Safepay's server API using context.env.SAFEPAY_API_KEY.
  // 3. Sign redirect URLs pointing to `${context.env.SITE_URL}/order-confirmation` and `/checkout`.
  // 4. Return `{ status: "redirect", provider: "safepay", sessionId, checkoutUrl }`.
  // 5. Verify Safepay webhook HMAC signatures server-side before marking any order paid.

  return new Response(
    JSON.stringify({
      status: 'coming_soon',
      provider: 'safepay',
      message:
        'Online payment coming soon. Hosted checkout (Safepay) is not connected yet, so no order was placed and no payment was collected.',
    }),
    { status: 501, headers: JSON_HEADERS }
  );
}

export async function onRequestGet(): Promise<Response> {
  return new Response(
    JSON.stringify({
      status: 'coming_soon',
      provider: 'safepay',
      message: 'Method not allowed. Use POST /api/create-checkout.',
    }),
    { status: 405, headers: JSON_HEADERS }
  );
}
