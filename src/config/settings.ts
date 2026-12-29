import { z } from 'zod';

const httpsUrl = z.string().refine(value => {
  const url = URL.parse(value);
  return url?.protocol === 'https:' && !url.username && !url.password;
}, 'Expected an HTTPS URL without credentials');
const destination = z.union([httpsUrl, z.string().regex(/^\/(?!\/)[^\s\\]*$/)]);
export const publicSettings = z.object({
  brand: z.string().min(1).optional(),
  whatsapp: z.string().regex(/^[1-9]\d{7,14}$/, 'Use international digits only').optional(),
  email: z.email().optional(),
  instagram: httpsUrl.optional(),
  privacy: destination.optional(),
  terms: destination.optional(),
  assessment: httpsUrl.optional(),
});

export function planContactUrl(whatsapp: string | undefined, plan: string) {
  if (!whatsapp) return undefined;
  const message = `Olá! Tenho interesse no plano ${plan}.`;
  return `${whatsapp}?text=${encodeURIComponent(message)}`;
}
