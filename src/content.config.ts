import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { articleMetadata } from './lib/articles';

const explore = defineCollection({
  loader: glob({ base: './src/content/explore', pattern: '*.mdx' }),
  schema: ({ image }) => articleMetadata.extend({ cover: image() }),
});

export const collections = { explore };
