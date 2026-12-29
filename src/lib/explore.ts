import { getCollection } from 'astro:content';
import { publishedByDate } from './articles';

export async function publishedPosts() {
  return publishedByDate(await getCollection('explore'));
}
