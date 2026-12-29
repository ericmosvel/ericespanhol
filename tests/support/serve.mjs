import { build } from 'astro';
import { preview } from 'vite';

// Override .env.production in this process only. Never send test sessions to Supabase.
Object.assign(process.env, {
  SITE_URL:'https://espanhol.example',
  PUBLIC_SUPABASE_URL:'',
  PUBLIC_WHATSAPP:'5511999999999',
  PUBLIC_BRAND_NAME:'Espanhol',
  PUBLIC_CONTACT_EMAIL:'test@example.org',
  PUBLIC_PRIVACY_URL:'/privacidade/',
  PUBLIC_TERMS_URL:'',
  PUBLIC_INSTAGRAM_URL:'',
});
const outDir = './.test-dist';
await build({ outDir, logLevel:'warn' });
await preview({
  configFile:'tests/support/preview.ts',
  build:{ outDir },
  preview:{ host:'127.0.0.1', port:4381, strictPort:true },
});
