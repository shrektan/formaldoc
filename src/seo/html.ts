import { translations, type Language } from '../i18n/translations';
import { FEEDBACK_URL, GITHUB_URL, NPM_URL, SEO_GUIDE, SEO_META, SITE_URL } from './content';

export type StaticPageVariant = 'root' | 'en' | 'cn';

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
        codeRepository: GITHUB_URL,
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

export function extractViteAssets(builtIndexHtml: string): string {
  const tagPattern =
    /<(?:script\b[^>]*\btype=(?:"module"|'module'|module(?=[\s>]))[^>]*>[\s\S]*?<\/script>|link\b[^>]*\brel=(?:"(?:stylesheet|modulepreload)"|'(?:stylesheet|modulepreload)'|(?:stylesheet|modulepreload)(?=[\s>]))[^>]*\/?>)/gi;
  const tags = builtIndexHtml.match(tagPattern) ?? [];
  const hasModuleScript = tags.some((tag) => /^<script\b/i.test(tag));

  if (!hasModuleScript) {
    throw new Error('Failed to extract Vite module script tag from built index.html');
  }

  return tags.join('\n    ');
}

export function renderStaticRootHtml(lang: Language, version: string): string {
  const t = translations[lang];
  const guide = SEO_GUIDE[lang];
  const altLangPath = lang === 'cn' ? '/en' : '/cn';
  const altLangHrefLang = lang === 'cn' ? 'en' : 'zh-CN';

  const highlightsHtml = guide.highlights
    .map(
      (item) => `        <article class="seo-card">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </article>`
    )
    .join('\n');

  const templatesRowsHtml = guide.templates
    .map(
      (row) => `            <tr>
              <td><strong>${escapeHtml(row.name)}</strong></td>
              <td>${escapeHtml(row.specs)}</td>
              <td>${escapeHtml(row.bestFor)}</td>
            </tr>`
    )
    .join('\n');

  const syntaxHtml = guide.syntaxItems
    .map(
      (item) => `        <li class="seo-syntax-item">
          <div class="seo-syntax-head">
            <code class="seo-syntax-code">${escapeHtml(item.syntax)}</code>
            <span class="seo-syntax-label">${escapeHtml(item.label)}</span>
          </div>
          <p>${escapeHtml(item.detail)}</p>
        </li>`
    )
    .join('\n');

  const faqsHtml = guide.faqs
    .map(
      (faq) => `        <details class="seo-faq-item">
          <summary class="seo-faq-summary">${escapeHtml(faq.question)}</summary>
          <div class="seo-faq-answer">
            <p>${escapeHtml(faq.answer)}</p>
          </div>
        </details>`
    )
    .join('\n');

  return `<div class="app-simple">
    <div class="workspace-viewport">
      <header class="header-simple">
        <div class="header-title">
          <div class="brand-lockup">
            <span class="logo-frame">
              <img src="/logo.png" alt="FormalDoc Logo" class="logo" width="29" height="29" />
            </span>
            <div class="brand-copy">
              <h1>${escapeHtml(t.header.title)}</h1>
              <p class="tagline">${escapeHtml(t.header.tagline)}</p>
            </div>
          </div>
          <div class="header-actions">
            <a
              href="${GITHUB_URL}"
              target="_blank"
              rel="noopener noreferrer"
              class="github-link"
              title="GitHub"
              aria-label="FormalDoc on GitHub"
            >GitHub</a>
            <nav class="language-switch" aria-label="Language">
              <a href="/cn" hreflang="zh-CN" class="lang-btn${lang === 'cn' ? ' active' : ''}"${lang === 'cn' ? ' aria-current="page"' : ''}>中文</a>
              <a href="/en" hreflang="en" class="lang-btn${lang === 'en' ? ' active' : ''}"${lang === 'en' ? ' aria-current="page"' : ''}>EN</a>
            </nav>
          </div>
        </div>
        <p class="tip">${escapeHtml(t.header.tip)}</p>
      </header>
      <main class="main-simple">
        <section class="seo-guide" aria-labelledby="seo-intro-heading">
          <div class="seo-block">
            <p class="seo-eyebrow">${escapeHtml(guide.eyebrow)}</p>
            <h2 id="seo-intro-heading">${escapeHtml(guide.introHeading)}</h2>
            <p class="seo-lead">${escapeHtml(guide.introLead)}</p>
            <div class="seo-highlights">
${highlightsHtml}
            </div>
          </div>

          <section class="seo-block" aria-labelledby="seo-templates-heading">
            <h2 id="seo-templates-heading">${escapeHtml(guide.templatesHeading)}</h2>
            <p class="seo-lead">${escapeHtml(guide.templatesLead)}</p>
            <div class="seo-table-wrap">
              <table class="seo-table">
                <thead>
                  <tr>
                    <th scope="col">${escapeHtml(guide.templateColumns.template)}</th>
                    <th scope="col">${escapeHtml(guide.templateColumns.specs)}</th>
                    <th scope="col">${escapeHtml(guide.templateColumns.bestFor)}</th>
                  </tr>
                </thead>
                <tbody>
${templatesRowsHtml}
                </tbody>
              </table>
            </div>
          </section>

          <section class="seo-block" aria-labelledby="seo-syntax-heading">
            <h2 id="seo-syntax-heading">${escapeHtml(guide.syntaxHeading)}</h2>
            <p class="seo-lead">${escapeHtml(guide.syntaxLead)}</p>
            <ul class="seo-syntax-grid">
${syntaxHtml}
            </ul>
          </section>

          <section class="seo-block seo-faq" aria-labelledby="seo-faq-heading">
            <h2 id="seo-faq-heading">${escapeHtml(guide.faqHeading)}</h2>
            <div class="seo-faq-list">
${faqsHtml}
            </div>
          </section>

          <section class="seo-block seo-automation" aria-labelledby="seo-automation-heading">
            <h2 id="seo-automation-heading">${escapeHtml(guide.automationHeading)}</h2>
            <p class="seo-lead">${escapeHtml(guide.automationLead)}</p>
            <pre class="seo-cli-box"><code>${escapeHtml(guide.cliCommand)}</code></pre>
            <div class="seo-ext-links">
              <a href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.githubLabel)}</a>
              <a href="${NPM_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.npmLabel)}</a>
            </div>
          </section>
        </section>
      </main>
    </div>
    <footer class="footer-simple">
      <p>${escapeHtml(t.footer.tagline)}</p>
      <a class="footer-feedback" href="${FEEDBACK_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.footer.feedback)}</a>
      <a class="footer-link" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.footer.github)}</a>
      <a class="footer-link" href="${NPM_URL}" target="_blank" rel="noopener noreferrer">${escapeHtml(t.footer.npm)}</a>
      <a class="footer-link" href="${altLangPath}" hreflang="${altLangHrefLang}">${escapeHtml(t.footer.switchLanguage)}</a>
      <p class="version">v${escapeHtml(version)}</p>
    </footer>
  </div>`;
}

export function renderSeoHtml({
  page,
  version,
  viteAssetsHtml,
}: {
  page: StaticPageVariant;
  version: string;
  viteAssetsHtml: string;
}): string {
  const lang: Language = page === 'cn' ? 'cn' : 'en';
  const meta = SEO_META[lang];
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
  const ogImageUrl = `${SITE_URL}${meta.ogImage}`;
  const jsonLd = serializeJsonLd(buildJsonLd(lang, version));

  return `<!DOCTYPE html>
<html lang="${meta.htmlLang}">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!-- Primary Meta Tags -->
    <title>${escapeHtml(meta.title)}</title>
    <meta name="title" content="${escapeHtml(meta.title)}" />
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <meta name="keywords" content="${escapeHtml(meta.keywords)}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="alternate" hreflang="en" href="${SITE_URL}/" />
    <link rel="alternate" hreflang="zh-CN" href="${SITE_URL}/cn" />
    <link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />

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
    <script type="application/ld+json">${jsonLd}</script>

    ${viteAssetsHtml}
  </head>
  <body>
    <div id="root">${renderStaticRootHtml(lang, version)}</div>
  </body>
</html>
`;
}
