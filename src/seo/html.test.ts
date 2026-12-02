import { describe, it, expect } from 'bun:test';
import { SEO_GUIDE, SEO_META, SITE_URL } from './content';
import {
  buildJsonLd,
  escapeHtml,
  extractViteAssets,
  renderSeoHtml,
  renderStaticRootHtml,
  serializeJsonLd,
} from './html';

const SAMPLE_BUILT_HTML = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <link rel="modulepreload" crossorigin href="/assets/vendor-abc.js">
    <script type="module" crossorigin src="/assets/index-123.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-456.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

describe('SEO HTML generation', () => {
  describe('escapeHtml and serializeJsonLd', () => {
    it('escapes HTML special characters safely', () => {
      expect(escapeHtml(`<script attr="a" & 'b'>`)).toBe(
        '&lt;script attr=&quot;a&quot; &amp; &#39;b&#39;&gt;'
      );
    });

    it('neutralizes closing script tags in JSON-LD output', () => {
      const serialized = serializeJsonLd({ text: '</script><script>alert(1)</script>' });
      expect(serialized).not.toContain('</script>');
      expect(serialized).toContain('\\u003c/script\\u003e');
      expect(JSON.parse(serialized)).toEqual({ text: '</script><script>alert(1)</script>' });
    });
  });

  describe('extractViteAssets', () => {
    it('extracts module script, stylesheet, and modulepreload tags in order', () => {
      const assets = extractViteAssets(SAMPLE_BUILT_HTML);
      expect(assets).toContain(
        '<link rel="modulepreload" crossorigin href="/assets/vendor-abc.js">'
      );
      expect(assets).toContain(
        '<script type="module" crossorigin src="/assets/index-123.js"></script>'
      );
      expect(assets).toContain('<link rel="stylesheet" crossorigin href="/assets/index-456.css">');
    });

    it('throws when no Vite module script tag is present', () => {
      expect(() =>
        extractViteAssets('<html><head><link rel="stylesheet" href="/a.css"></head></html>')
      ).toThrow();
    });
  });

  describe('buildJsonLd', () => {
    it('builds valid WebApplication and FAQPage graph matching visible FAQs 1:1', () => {
      for (const lang of ['en', 'cn'] as const) {
        const graph = buildJsonLd(lang, '1.21.0') as {
          '@context': string;
          '@graph': Array<Record<string, unknown>>;
        };

        expect(graph['@context']).toBe('https://schema.org');
        expect(graph['@graph']).toHaveLength(2);

        const webApp = graph['@graph'][0];
        const faqPage = graph['@graph'][1];
        const expectedUrl = `${SITE_URL}${SEO_META[lang].canonicalPath}`;

        expect(webApp['@type']).toBe('WebApplication');
        expect(webApp.url).toBe(expectedUrl);
        expect(webApp.softwareVersion).toBe('1.21.0');
        expect(webApp.isAccessibleForFree).toBe(true);

        expect(faqPage['@type']).toBe('FAQPage');
        const mainEntity = faqPage.mainEntity as Array<{
          '@type': string;
          name: string;
          acceptedAnswer: { '@type': string; text: string };
        }>;
        expect(mainEntity).toHaveLength(SEO_GUIDE[lang].faqs.length);
        mainEntity.forEach((entry, index) => {
          expect(entry.name).toBe(SEO_GUIDE[lang].faqs[index].question);
          expect(entry.acceptedAnswer.text).toBe(SEO_GUIDE[lang].faqs[index].answer);
        });
      }
    });
  });

  describe('renderSeoHtml', () => {
    const assets = extractViteAssets(SAMPLE_BUILT_HTML);

    it('renders root English HTML with canonical /, hreflang alternates, OG/Twitter cards, and JSON-LD', () => {
      const html = renderSeoHtml({ page: 'root', version: '1.21.0', viteAssetsHtml: assets });

      expect(html).toContain('<html lang="en">');
      expect(html).toContain(`<title>${escapeHtml(SEO_META.en.title)}</title>`);
      expect(html).toContain(
        `<meta name="description" content="${escapeHtml(SEO_META.en.description)}" />`
      );
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="en" href="${SITE_URL}/" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="zh-CN" href="${SITE_URL}/cn" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
      expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og-en.png" />`);
      expect(html).toContain(`<meta name="twitter:card" content="summary_large_image" />`);
      expect(html).toContain(`<meta name="twitter:image" content="${SITE_URL}/og-en.png" />`);
      expect(html).toContain(
        '<script type="module" crossorigin src="/assets/index-123.js"></script>'
      );

      const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      expect(jsonLdMatch).not.toBeNull();
      const parsed = JSON.parse(jsonLdMatch![1]);
      expect(parsed['@graph'][0].inLanguage).toBe('en');
    });

    it('renders /en variant pointing canonical and og:url to root /', () => {
      const html = renderSeoHtml({ page: 'en', version: '1.21.0', viteAssetsHtml: assets });

      expect(html).toContain('<html lang="en">');
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
      expect(html).not.toContain(`<link rel="canonical" href="${SITE_URL}/en" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
    });

    it('renders /cn Chinese HTML with zh-CN lang, canonical /cn, symmetric hreflang, and niche terms', () => {
      const html = renderSeoHtml({ page: 'cn', version: '1.21.0', viteAssetsHtml: assets });

      expect(html).toContain('<html lang="zh-CN">');
      expect(html).toContain(`<title>${escapeHtml(SEO_META.cn.title)}</title>`);
      expect(html).toContain(
        `<meta name="description" content="${escapeHtml(SEO_META.cn.description)}" />`
      );
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/cn" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="en" href="${SITE_URL}/" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="zh-CN" href="${SITE_URL}/cn" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/cn" />`);
      expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og-cn.png" />`);
      expect(html).toContain('OMML');
      expect(html).toContain('LaTeX');
      expect(html).toContain('GB/T 9704');
      expect(html).toContain('仿宋');
    });
  });

  describe('renderStaticRootHtml', () => {
    it('includes crawlable language links, template specs, and details/summary FAQs without headings inside summary', () => {
      for (const lang of ['en', 'cn'] as const) {
        const rootHtml = renderStaticRootHtml(lang, '1.21.0');
        expect(rootHtml).toContain('href="/cn"');
        expect(rootHtml).toContain('href="/en"');
        expect(rootHtml).toContain('OMML');
        expect(rootHtml).toContain('LaTeX');
        expect(rootHtml).toContain('GB/T 9704');
        expect(rootHtml).not.toMatch(/<summary\b[^>]*>(?:(?!<\/summary>)[\s\S])*?<h[1-6]\b/i);

        for (const faq of SEO_GUIDE[lang].faqs) {
          expect(rootHtml).toContain(
            `<summary class="seo-faq-summary">${escapeHtml(faq.question)}</summary>`
          );
          expect(rootHtml).toContain(`<p>${escapeHtml(faq.answer)}</p>`);
        }
      }
    });
  });
});
