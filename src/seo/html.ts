import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Language } from '../i18n/translations';
import { SEO_GUIDE, SEO_META, SITE_URL } from './content';
import { StaticPageShell } from './StaticPageShell';

export type StaticPageVariant = 'root' | 'en' | 'cn';

const PLACEHOLDER_LANG = '__SEO_LANG__';
const PLACEHOLDER_HEAD = '<!--seo-head-->';
const PLACEHOLDER_ROOT = '<!--seo-root-->';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function resolvePageLanguage(page: StaticPageVariant): Language {
  return page === 'en' ? 'en' : 'cn';
}

export function buildJsonLd(lang: Language, version: string): Record<string, unknown> {
  const meta = SEO_META[lang];
  const guide = SEO_GUIDE[lang];
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#app`,
        name: 'FormalDoc',
        url: canonicalUrl,
        description: meta.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        softwareVersion: version,
        inLanguage: meta.htmlLang,
        isAccessibleForFree: true,
        license: 'https://opensource.org/licenses/Apache-2.0',
        codeRepository: 'https://github.com/shrektan/formaldoc',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: meta.priceCurrency,
        },
        featureList: guide.featureList,
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        inLanguage: meta.htmlLang,
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function renderSeoHead(page: StaticPageVariant, version: string): string {
  const lang = resolvePageLanguage(page);
  const meta = SEO_META[lang];
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
  const cnUrl = `${SITE_URL}${SEO_META.cn.canonicalPath}`;
  const enUrl = `${SITE_URL}${SEO_META.en.canonicalPath}`;
  const ogImageUrl = `${SITE_URL}${meta.ogImage}`;
  const jsonLd = serializeJsonLd(buildJsonLd(lang, version));

  return `<!-- Primary Meta Tags -->
    <title>${escapeHtml(meta.title)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <meta name="keywords" content="${escapeHtml(meta.keywords)}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="zh-CN" href="${cnUrl}" />
    <link rel="alternate" hreflang="en" href="${enUrl}" />
    <link rel="alternate" hreflang="x-default" href="${enUrl}" />

    <!-- Open Graph / Facebook / WeChat -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="FormalDoc" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:locale" content="${meta.ogLocale}" />
    <meta property="og:locale:alternate" content="${meta.ogLocaleAlternate}" />
    <meta property="og:title" content="${escapeHtml(meta.ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(meta.ogDescription)}" />
    <meta property="og:image" content="${ogImageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(meta.ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(meta.ogDescription)}" />
    <meta name="twitter:image" content="${ogImageUrl}" />
    <meta name="twitter:image:alt" content="${escapeHtml(meta.ogImageAlt)}" />

    <!-- Structured Data -->
    <script type="application/ld+json">${jsonLd}</script>`;
}

export function renderStaticRootHtml(lang: Language, version: string): string {
  return renderToStaticMarkup(createElement(StaticPageShell, { language: lang, version }));
}

export function injectSeoIntoHtml(
  templateHtml: string,
  {
    page,
    version,
    includeStaticRoot,
  }: {
    page: StaticPageVariant;
    version: string;
    includeStaticRoot: boolean;
  }
): string {
  for (const token of [PLACEHOLDER_LANG, PLACEHOLDER_HEAD, PLACEHOLDER_ROOT]) {
    if (!templateHtml.includes(token)) {
      throw new Error(`Expected placeholder "${token}" in index.html template`);
    }
  }

  const lang = resolvePageLanguage(page);
  const meta = SEO_META[lang];
  const headHtml = renderSeoHead(page, version);
  const rootHtml = includeStaticRoot ? renderStaticRootHtml(lang, version) : '';

  return templateHtml
    .replace(PLACEHOLDER_LANG, meta.htmlLang)
    .replace(PLACEHOLDER_HEAD, headHtml)
    .replace(PLACEHOLDER_ROOT, rootHtml);
}

export function renderSitemapXml(): string {
  const cnUrl = `${SITE_URL}${SEO_META.cn.canonicalPath}`;
  const enUrl = `${SITE_URL}${SEO_META.en.canonicalPath}`;
  const alternates = `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${cnUrl}" />
    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
  <url>
    <loc>${cnUrl}</loc>
${alternates}
  </url>
  <url>
    <loc>${enUrl}</loc>
${alternates}
  </url>
</urlset>
`;
}
