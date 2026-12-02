import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { version } from './package.json';
import { extractViteAssets, renderSeoHtml } from './src/seo/html';

function seoStaticPagesPlugin(appVersion: string): Plugin {
  return {
    name: 'formaldoc-seo-static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const indexAsset = bundle['index.html'];
      if (!indexAsset || indexAsset.type !== 'asset') {
        throw new Error('Expected built index.html asset in Rollup bundle');
      }

      const rawHtml =
        typeof indexAsset.source === 'string'
          ? indexAsset.source
          : Buffer.from(indexAsset.source).toString('utf8');
      const viteAssetsHtml = extractViteAssets(rawHtml);

      indexAsset.source = renderSeoHtml({
        page: 'root',
        version: appVersion,
        viteAssetsHtml,
      });

      for (const page of ['en', 'cn'] as const) {
        this.emitFile({
          type: 'asset',
          fileName: `${page}.html`,
          source: renderSeoHtml({
            page,
            version: appVersion,
            viteAssetsHtml,
          }),
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), seoStaticPagesPlugin(version)],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
});
