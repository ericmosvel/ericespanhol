import { expect, test } from '@playwright/test';

test('published articles resolve in date order with consistent metadata and sitemap',async ({ page,request }) => {
  const root = 'https://espanhol.example';
  await page.goto('/explore/');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',`${root}/explore/`);
  const articles = await page.locator('.articles a').evaluateAll(links =>
    links.map(link => ({ path:link.getAttribute('href')!,title:link.querySelector('h2')!.textContent! })));
  expect(articles.length).toBeGreaterThan(0);
  const dates:number[] = [];
  for (const { path,title } of articles) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator('article h1')).toHaveText(title);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',root+path);
    const date = await page.locator('article time').getAttribute('datetime');
    await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content',date!);
    dates.push(Date.parse(date!));
  }
  expect(dates).toEqual([...dates].sort((a,b) => b-a));
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain(`Sitemap: ${root}/sitemap.xml`);
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const urls = await page.evaluate(xml => Array.from(
    new DOMParser().parseFromString(xml,'application/xml').querySelectorAll('loc'),el => el.textContent
  ),await sitemap.text());
  expect(urls.sort()).toEqual(['/', '/explore/', ...articles.map(a => a.path)].map(path => root+path).sort());
});
