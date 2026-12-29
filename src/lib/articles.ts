import { z } from 'zod';

export const articleMetadata = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.enum(['Aprenda na prática', 'Aprenda melhor', 'Cultura hispânica']),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  readingTime: z.number().int().positive(),
  publishedAt: z.coerce.date(),
  coverAlt: z.string(),
  featuredOrder: z.number().int().positive().optional(),
  draft: z.boolean().default(false),
});

export function publishedByDate<T extends { data: { draft: boolean; publishedAt: Date } }>(posts: readonly T[]) {
  return posts.filter(({ data }) => !data.draft)
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}
