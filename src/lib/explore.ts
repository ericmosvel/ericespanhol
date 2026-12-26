import { getCollection } from 'astro:content';

export async function publishedPosts() {
  const posts = await getCollection('explore', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}
