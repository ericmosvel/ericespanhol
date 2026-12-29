import { publicSettings, planContactUrl } from './settings';

const settings = publicSettings.parse({
  brand: import.meta.env.PUBLIC_BRAND_NAME?.trim() || undefined,
  whatsapp: import.meta.env.PUBLIC_WHATSAPP?.trim() || undefined,
  email: import.meta.env.PUBLIC_CONTACT_EMAIL?.trim() || undefined,
  instagram: import.meta.env.PUBLIC_INSTAGRAM_URL?.trim() || undefined,
  privacy: import.meta.env.PUBLIC_PRIVACY_URL?.trim() || undefined,
  terms: import.meta.env.PUBLIC_TERMS_URL?.trim() || undefined,
  assessment: import.meta.env.PUBLIC_SUPABASE_URL?.trim() || undefined,
});

const whatsapp = settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : undefined;
const origin = import.meta.env.SITE ? new URL(import.meta.env.SITE).origin : undefined;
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
  tagline: 'Mais que um idioma. Um mundo de conexões.',
  seo: {
    name: settings.brand ?? 'Espanhol para brasileiros',
    title: 'Aulas individuais de espanhol online para brasileiros',
    description: 'Aprenda espanhol em aulas individuais online com um professor nativo colombiano. Conheça o método, os materiais personalizados e os planos mensais.',
    language: 'pt-BR',
  },
  diagnostic: {
    href: '/teste/',
    ready: Boolean(settings.assessment) || import.meta.env.DEV,
    endpoint: settings.assessment ? new URL('/functions/v1/assessment',settings.assessment).href : '',
  },
  footerLinks: Object.entries(links).filter((entry): entry is [string, string] => !!entry[1]),
  whatsapp,
} as const;

export function planContact(plan: string) {
  return planContactUrl(whatsapp,plan);
}

export function siteOrigin(requestUrl: URL) {
  return site.origin ?? (import.meta.env.DEV ? requestUrl.origin : undefined);
}
