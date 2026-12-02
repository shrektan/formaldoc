import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { version } from './package.json';
import { injectSeoIntoHtml, renderSitemapXml } from './src/seo/html';

function seoStaticPagesPlugin(appVersion: string): Plugin[] {
  return [
    {
      name: 'formaldoc-seo-dev-html',
      apply: 'serve',
      transformIndexHtml(html, ctx) {
        const pathname = (ctx.originalUrl ?? '/').split('?')[0].replace(/\/+$/, '');
        const page = pathname === '/en' ? 'en' : 'root';
        return injectSeoIntoHtml(html, {
          page,
          version: appVersion,
          includeStaticRoot: false,
        });
      },
    },
    {
      name: 'formaldoc-seo-build-pages',
      apply: 'build',
      enforce: 'post',
      generateBundle(_options, bundle) {
        const indexAsset = bundle['index.html'];
        if (!indexAsset || indexAsset.type !== 'asset') {
          throw new Error('Expected built index.html asset in Rollup bundle');
        }

        const templateHtml =
          typeof indexAsset.source === 'string'
            ? indexAsset.source
            : Buffer.from(indexAsset.source).toString('utf8');

        indexAsset.source = injectSeoIntoHtml(templateHtml, {
          page: 'root',
          version: appVersion,
          includeStaticRoot: true,
        });

        for (const page of ['en', 'cn'] as const) {
          this.emitFile({
            type: 'asset',
            fileName: `${page}.html`,
            source: injectSeoIntoHtml(templateHtml, {
              page,
              version: appVersion,
              includeStaticRoot: true,
            }),
          });
        }

        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: renderSitemapXml(),
        });
      },
    },
  ];
}

export default defineConfig({
  plugins: [react(), seoStaticPagesPlugin(version)],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
});
