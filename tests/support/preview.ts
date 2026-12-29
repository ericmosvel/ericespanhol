import { defineConfig } from 'vite';
import { localAssessment } from './local.ts';

// Astro 7 excludes user plugins from `astro preview`. Serve the static build
// with Vite's MPA preview when testing the local API.
export default defineConfig({
  appType:'mpa',
  plugins:[{
    name:'assessment-preview',
    configurePreviewServer(server) {
      server.middlewares.use('/__assessment',localAssessment());
    },
  }],
});
