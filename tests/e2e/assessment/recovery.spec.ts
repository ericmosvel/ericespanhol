import { expect, test } from '@playwright/test';

test('keyboard navigation, exit cancellation and failed audio download preserve the question', { tag:'@regression' }, async ({ page }) => {
  await page.goto('/teste/');
  await page.locator('#begin').press('Enter');
  const first = page.getByLabel('Nunca estudei espanhol');
  await first.press('Space');
  await page.locator('#exit').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(first).toBeChecked();
  await page.locator('#next').click();
  await page.getByLabel('Viagens e turismo').check();
  await page.locator('#next').click();
  for (let i=0;i<4;i++) {
    const old = await page.locator('#question').innerText();
    await page.getByLabel('Não sei').check();
    await page.locator('#next').click();
    await expect(page.locator('#question')).not.toHaveText(old);
  }
  const listen = page.locator('#listen');
  await expect(listen).toContainText('0/2');
  await page.route('**/audios/A1/audio_A1-5.mp3',route => route.abort(),{ times:1 });
  await listen.click();
  await expect(page.getByRole('alert')).toContainText('reproduzir o áudio');
  await expect(listen).toBeEnabled();
  await expect(listen).toContainText('0/2');
  await listen.click();
  await expect(listen).toBeDisabled();
  await page.getByLabel('Não sei').check();
  await expect(listen).toContainText('1/2',{ timeout:15000 });
  await expect(page.getByLabel('Não sei')).toBeChecked();
});
