import type { APIRoute } from 'astro';
import { publishedPosts } from '../lib/explore';
import { site, siteOrigin } from '../config/site';

// A sitemap must contain absolute URLs. Skip it for builds without an origin.
export function getStaticPaths() {
  return site.origin || import.meta.env.DEV ? [{ params: { sitemap: 'sitemap' } }] : [];
}

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url);
  const posts = await publishedPosts();
  const paths = ['/', '/explore/', ...posts.map(post => `/explore/${encodeURIComponent(post.id)}/`)];
  const entries = paths.map(path => `<url><loc>${origin}${path}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
