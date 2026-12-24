import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE_CONFIG } from '../src/config/site';

interface SeoData {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: string;
  ogImage: string;
  jsonLd: Record<string, unknown>[];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function injectHeadTags(template: string, seo: SeoData): string {
  let out = template;

  // Replace existing title / description / og / twitter defaults cleanly
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  out = out.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i, '');
  out = out.replace(/<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i, '');

  const headExtras = [
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.businessName)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    ...seo.jsonLd.map(
      (schema) =>
        `<script type="application/ld+json" data-pawhaven-ld="true">${JSON.stringify(schema)}</script>`
    ),
  ].join('\n    ');

  return out.replace('</head>', `    ${headExtras}\n  </head>`);
}

async function run() {
  const rootDir = process.cwd();
  const distDir = path.resolve(rootDir, 'dist');
  const serverDir = path.resolve(rootDir, 'dist-server');
  const templatePath = path.resolve(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run `vite build` first.');
  }

  const template = fs.readFileSync(templatePath, 'utf-8');
  const entryCandidates = [
    path.resolve(serverDir, 'entry-server.js'),
    path.resolve(serverDir, 'entry-server.mjs'),
  ];
  const serverEntry = entryCandidates.find((p) => fs.existsSync(p));
  if (!serverEntry) {
    throw new Error('SSR entry bundle not found in dist-server/.');
  }

  const mod = await import(pathToFileURL(serverEntry).href);
  const routes: string[] = mod.getAllPrerenderPaths();
  const indexableRoutes: string[] = mod.getStaticIndexablePaths();

  for (const route of routes) {
    const { html, seo } = mod.renderRoute(route) as { html: string; seo: SeoData };
    let pageHtml = injectHeadTags(template, seo);
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${html}</div>`);

    // Only keep hero preload on the homepage so secondary routes don't waste bandwidth
    if (route !== '/') {
      pageHtml = pageHtml.replace(
        /\s*<link\s+rel="preload"\s+as="image"\s+href="[^"]+"\s+fetchpriority="high"\s*\/?>/i,
        ''
      );
    }

    let outFile: string;
    if (route === '/') {
      outFile = path.resolve(distDir, 'index.html');
    } else if (route === '/404') {
      outFile = path.resolve(distDir, '404.html');
    } else {
      const routeDir = path.resolve(distDir, route.replace(/^\/+/, ''));
      fs.mkdirSync(routeDir, { recursive: true });
      outFile = path.resolve(routeDir, 'index.html');
    }

    fs.writeFileSync(outFile, pageHtml, 'utf-8');
  }

  // Generate sitemap.xml (indexable routes + live products only)
  const baseUrl = SITE_CONFIG.SITE_URL.replace(/\/+$/, '');
  const sitemapEntries = indexableRoutes
    .map((route) => {
      const loc = route === '/' ? `${baseUrl}/` : `${baseUrl}${route}`;
      const priority =
        route === '/'
          ? '1.0'
          : route.startsWith('/collections/')
          ? '0.9'
          : route.startsWith('/products/')
          ? '0.9'
          : route.startsWith('/guides')
          ? '0.8'
          : '0.5';
      return [
        '  <url>',
        `    <loc>${escapeHtml(loc)}</loc>`,
        `    <lastmod>${SITE_CONFIG.lastUpdated}</lastmod>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    sitemapEntries,
    '</urlset>',
    '',
  ].join('\n');

  fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

  // Generate robots.txt referencing sitemap.xml
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /order-confirmation',
    'Disallow: /track-order',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');

  fs.writeFileSync(path.resolve(distDir, 'robots.txt'), robotsTxt, 'utf-8');

  // Clean up temporary SSR bundle so dist-server never ships
  fs.rmSync(serverDir, { recursive: true, force: true });

  console.log(
    `[prerender] Built ${routes.length} static HTML routes, sitemap.xml (${indexableRoutes.length} URLs), and robots.txt.`
  );
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
