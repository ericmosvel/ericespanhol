// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { loadEnv } from 'vite';

import tailwindcss from '@tailwindcss/vite';

const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), 'SITE_URL');
const site = SITE_URL ? new URL(SITE_URL) : undefined;
if (site && (site.protocol !== 'https:' || site.href !== `${site.origin}/`)) {
  throw new Error('SITE_URL must be an HTTPS origin without a path, query or credentials.');
}

export default defineConfig({
  site: site?.origin,
  redirects: { '/teste-de-espanhol/': '/teste/' },
  integrations: [mdx()],
  vite: {
    plugins: [tailwindcss(), {
      name: 'local-assessment',
      apply: 'serve',
      async configureServer(server) {
        const { localAssessment } = await import('./tests/support/local.ts');
        server.middlewares.use('/__assessment', localAssessment());
      }
    }]
  }
});
