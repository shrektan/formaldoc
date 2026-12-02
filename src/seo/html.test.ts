import { describe, it, expect } from 'bun:test';
import { SEO_GUIDE, SEO_META, SITE_URL } from './content';
import {
  buildJsonLd,
  escapeHtml,
  injectSeoIntoHtml,
  renderSitemapXml,
  renderStaticRootHtml,
  serializeJsonLd,
} from './html';

const SAMPLE_SHELL_HTML = `<!DOCTYPE html>
<html lang="__SEO_LANG__">
  <head>
    <meta charset="UTF-8" />
    <meta name="google-site-verification" content="keep-me" />
    <!--seo-head-->
    <script type="module" crossorigin src="/assets/index-123.js"></script>
    <link rel="stylesheet" crossorigin href="/assets/index-456.css">
  </head>
  <body>
    <div id="root"><!--seo-root--></div>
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

  describe('buildJsonLd', () => {
    it('builds valid WebApplication and FAQPage graph matching visible FAQs 1:1', () => {
      for (const lang of ['cn', 'en'] as const) {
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

  describe('injectSeoIntoHtml', () => {
    it('throws when required placeholders are missing from the HTML shell', () => {
      expect(() =>
        injectSeoIntoHtml('<html><head></head><body></body></html>', {
          page: 'root',
          version: '1.21.0',
          includeStaticRoot: true,
        })
      ).toThrow();
    });

    it('renders root Chinese HTML with canonical /, symmetric hreflang, preserved head tags, and JSON-LD', () => {
      const html = injectSeoIntoHtml(SAMPLE_SHELL_HTML, {
        page: 'root',
        version: '1.21.0',
        includeStaticRoot: true,
      });

      expect(html).toContain('<html lang="zh-CN">');
      expect(html).toContain(`<title>${escapeHtml(SEO_META.cn.title)}</title>`);
      expect(html).not.toContain('<meta name="title"');
      expect(html).toContain(
        `<meta name="description" content="${escapeHtml(SEO_META.cn.description)}" />`
      );
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="zh-CN" href="${SITE_URL}/" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="en" href="${SITE_URL}/en" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE_URL}/en" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
      expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og-cn.png" />`);
      expect(html).toContain('<meta name="google-site-verification" content="keep-me" />');
      expect(html).toContain(
        '<script type="module" crossorigin src="/assets/index-123.js"></script>'
      );
      expect(html).toContain('<link rel="stylesheet" crossorigin href="/assets/index-456.css">');
      expect(html).toContain('OMML');
      expect(html).toContain('GB/T 9704');
      expect(html).toContain('仿宋');
      expect(html).toContain('$...$ / $$...$$');
      expect(html).toContain('（$$...$$）');

      const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      expect(jsonLdMatch).not.toBeNull();
      const parsed = JSON.parse(jsonLdMatch![1]);
      expect(parsed['@graph'][0].inLanguage).toBe('zh-CN');
    });

    it('renders /cn alias pointing canonical and og:url to root /', () => {
      const html = injectSeoIntoHtml(SAMPLE_SHELL_HTML, {
        page: 'cn',
        version: '1.21.0',
        includeStaticRoot: true,
      });

      expect(html).toContain('<html lang="zh-CN">');
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
      expect(html).not.toContain(`<link rel="canonical" href="${SITE_URL}/cn" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/" />`);
    });

    it('renders /en English HTML with canonical /en, symmetric hreflang, and OG/Twitter cards', () => {
      const html = injectSeoIntoHtml(SAMPLE_SHELL_HTML, {
        page: 'en',
        version: '1.21.0',
        includeStaticRoot: true,
      });

      expect(html).toContain('<html lang="en">');
      expect(html).toContain(`<title>${escapeHtml(SEO_META.en.title)}</title>`);
      expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/en" />`);
      expect(html).toContain(`<meta property="og:url" content="${SITE_URL}/en" />`);
      expect(html).toContain(`<meta property="og:image" content="${SITE_URL}/og-en.png" />`);
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
      expect(html).toContain(`<meta name="twitter:image" content="${SITE_URL}/og-en.png" />`);
      expect(html).toContain('$...$ &amp; $$...$$');
      expect(html).toContain('($$...$$)');
    });

    it('supports dev mode injection without static root content', () => {
      const html = injectSeoIntoHtml(SAMPLE_SHELL_HTML, {
        page: 'root',
        version: '1.21.0',
        includeStaticRoot: false,
      });

      expect(html).toContain('<div id="root"></div>');
    });
  });

  describe('renderStaticRootHtml', () => {
    it('places seo-guide outside workspace-viewport, renders SVG icon, and matches FAQs 1:1', () => {
      for (const lang of ['cn', 'en'] as const) {
        const rootHtml = renderStaticRootHtml(lang, '1.21.0');
        const expectedAriaLabel = lang === 'cn' ? 'aria-label="语言切换"' : 'aria-label="Language"';

        expect(rootHtml).toContain('href="/"');
        expect(rootHtml).toContain('href="/en"');
        expect(rootHtml).not.toContain('href="/cn"');
        expect(rootHtml).toContain(expectedAriaLabel);
        expect(rootHtml).toMatch(/class="github-link"[^>]*><svg\b/);
        expect(rootHtml).toContain(
          '<main class="main-simple"></main></div><section class="seo-guide"'
        );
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

  describe('renderSitemapXml', () => {
    it('lists canonical / and /en with symmetric hreflang alternates and omits /cn', () => {
      const xml = renderSitemapXml();

      expect(xml).toContain(`<loc>${SITE_URL}/</loc>`);
      expect(xml).toContain(`<loc>${SITE_URL}/en</loc>`);
      expect(xml).not.toContain(`${SITE_URL}/cn`);
      expect(xml).toContain(`hreflang="zh-CN" href="${SITE_URL}/"`);
      expect(xml).toContain(`hreflang="en" href="${SITE_URL}/en"`);
      expect(xml).toContain(`hreflang="x-default" href="${SITE_URL}/en"`);
    });
  });
});
