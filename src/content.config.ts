import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const explore = defineCollection({
  loader: glob({ base: './src/content/explore', pattern: '*.mdx' }),
  schema: ({ image }) => z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.enum(['Aprenda na prática', 'Aprenda melhor', 'Cultura hispânica']),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    readingTime: z.number().int().positive(),
    publishedAt: z.coerce.date(),
    cover: image(),
    coverAlt: z.string(),
    featuredOrder: z.number().int().positive().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { explore };
