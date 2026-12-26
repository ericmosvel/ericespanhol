import { z } from 'astro/zod';

// Only public, build-time settings. Empty values keep the preview usable.
const httpsUrl = z.string().refine(value => {
  const url = URL.parse(value);
  return url?.protocol === 'https:' && !url.username && !url.password;
}, 'Expected an HTTPS URL without credentials');
const destination = z.union([httpsUrl, z.string().regex(/^\/(?!\/)[^\s\\]*$/)]);
const settings = z.object({
  brand: z.string().min(1).optional(),
  whatsapp: z.string().regex(/^[1-9]\d{7,14}$/, 'Use international digits only').optional(),
  email: z.email().optional(),
  instagram: httpsUrl.optional(),
  privacy: destination.optional(),
  terms: destination.optional(),
  diagnostic: destination.optional(),
}).parse({
  brand: import.meta.env.PUBLIC_BRAND_NAME?.trim() || undefined,
  whatsapp: import.meta.env.PUBLIC_WHATSAPP?.trim() || undefined,
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || undefined,
  instagram: import.meta.env.PUBLIC_INSTAGRAM_URL?.trim() || undefined,
  privacy: import.meta.env.PUBLIC_PRIVACY_URL?.trim() || undefined,
  terms: import.meta.env.PUBLIC_TERMS_URL?.trim() || undefined,
  diagnostic: import.meta.env.PUBLIC_DIAGNOSTIC_URL?.trim() || undefined,
});

const whatsapp = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : undefined;
const preview = '/teste-de-espanhol/';
const origin = import.meta.env.SITE ? new URL(import.meta.env.SITE).origin : undefined;
const diagnostic = new URL(settings.diagnostic ?? preview, origin ?? 'https://preview.invalid');
const isPreview = diagnostic.origin === (origin ?? 'https://preview.invalid')
  && diagnostic.pathname.replace(/\/?$/, '/') === preview;
const links = {
  Privacidade: settings.privacy,
  Termos: settings.terms,
  Instagram: settings.instagram,
  'E-mail': settings.email && `mailto:${settings.email}`,
  WhatsApp: whatsapp,
};

export const site = {
  // Astro exposes the validated SITE_URL from astro.config.mjs here.
  origin,
  brand: settings.brand ?? 'Sua marca',
  tagline: 'Mais que um idioma. Um mundo de conexões.',
  seo: {
    name: settings.brand ?? 'Espanhol para brasileiros',
    title: 'Aulas individuais de espanhol online para brasileiros',
    description: 'Aprenda espanhol em aulas individuais online com um professor nativo colombiano. Conheça o método, os materiais personalizados e os planos mensais.',
    language: 'pt-BR',
  },
  diagnostic: {
    href: settings.diagnostic ?? preview,
    ready: !isPreview,
  },
  footerLinks: Object.entries(links).filter((entry): entry is [string, string] => !!entry[1]),
  whatsapp,
} as const;

export function planContact(plan: string) {
  if (!whatsapp) return undefined;
  const message = `Olá! Tenho interesse no plano ${plan}.`;
  return `${whatsapp}?text=${encodeURIComponent(message)}`;
}

export function siteOrigin(requestUrl: URL) {
  return site.origin ?? (import.meta.env.DEV ? requestUrl.origin : undefined);
}
