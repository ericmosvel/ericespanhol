import { expect, test } from '@playwright/test';

test('landing links point to the diagnostic, local sections and intended contact channels',async ({ page }) => {
  await page.goto('/');
  const ctas = page.locator('a.quiz');
  await expect(ctas).toHaveCount(4);
  for (const cta of await ctas.all()) await expect(cta).toHaveAttribute('href','/teste/');
  const missing = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(a => a.getAttribute('href')!.slice(1)).filter(id => !document.getElementById(id)));
  expect(missing).toEqual([]);
  for (const plan of ['Essencial','Intensivo']) {
    const href = await page.getByRole('link',{ name:`Quero este plano: ${plan}` }).getAttribute('href');
    const link = new URL(href!);
    expect(link.origin + link.pathname).toBe('https://wa.me/5511999999999');
    expect(link.searchParams.get('text')).toContain(plan);
  }
  await expect(page.locator('footer a[href="mailto:test@example.org"]')).toHaveCount(1);
  await expect(page.locator('footer a[href="/privacidade/"]')).toHaveCount(1);
  await expect(page.locator('footer').getByText('Instagram')).toHaveCount(0);
});

test('mobile navigation restores keyboard focus and closes after navigation',async ({ page }) => {
  await page.setViewportSize({ width:360,height:760 });
  await page.goto('/');
  const menu = page.getByRole('button',{ name:'Menu' });
  await menu.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.locator('#links')).toBeHidden();
  await menu.click();
  await page.locator('#links a[href="#plans"]').click();
  await expect(page).toHaveURL(/#plans$/);
  await expect(page.locator('#links')).toBeHidden();
});

test('legacy redirect and error page stay outside the search index',async ({ page,request }) => {
  await page.goto('/teste-de-espanhol/');
  await expect(page).toHaveURL(/\/teste\/$/);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex');
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  expect((await request.get('/missing-page/')).status()).toBe(404);
  await page.goto('/404.html');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex');
  await page.getByRole('link',{ name:'Voltar ao início' }).click();
  await expect(page).toHaveURL(/\/$/);
});
