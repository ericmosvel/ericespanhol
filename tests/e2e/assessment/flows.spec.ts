import { test, expect, type Page } from '@playwright/test';

async function next(page: Page) {
  const response = page.waitForResponse(r => r.url().endsWith('/__assessment'));
  await page.locator('#next').click();
  expect((await response).status()).toBe(200);
  await expect(page.locator('#steps')).toHaveAttribute('aria-busy','false');
}
test('360px: landing, short route, two audio plays, results and reset', { tag:'@regression' }, async ({ page }) => {
  await page.setViewportSize({ width:360,height:760 });
  const errors:string[] = [], audio:string[] = [];
  page.on('pageerror',e => errors.push(e.message));
  page.on('console',m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request',r => { if (r.url().includes('/audios/')) audio.push(r.url()); });
  await page.goto('/');
  await expect(page.locator('a.quiz').first()).toHaveAttribute('href','/teste/');
  await page.locator('a.quiz').first().click();
  await expect(page.locator('#welcome')).toHaveCSS('display','grid');
  await page.locator('#begin').click();
  await page.getByLabel('Nunca estudei espanhol').check();
  await next(page);
  await page.getByLabel('Viagens e turismo').check();
  await next(page);
  for (let i=0;i<5;i++) {
    if (i === 4) {
      expect(audio).toHaveLength(0);
      await page.locator('#listen').click();
      await expect(page.locator('#listen')).toContainText('1/2',{ timeout:10000 });
      expect(audio.map(url => new URL(url).pathname)).toEqual(['/audios/A1/audio_A1-5.mp3']);
      await page.locator('#listen').click();
      await expect(page.locator('#listen')).toBeDisabled({ timeout:10000 });
    }
    await page.getByLabel('Não sei').check();
    await next(page);
  }
  await next(page);
  await expect(page.locator('#level')).toHaveText('Começando do zero');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.locator('#restart').click();
  await expect(page.locator('#begin')).toBeEnabled();
  expect(errors).toEqual([]);
});

async function startFull(page:Page, experience:string) {
  await page.goto('/teste/');
  await page.locator('#begin').click();
  await page.getByLabel(experience).check();
  await next(page);
  await page.getByLabel('Estudos e formação acadêmica').check();
  await next(page);
  for (let i=1;i<=15;i++) {
    await page.locator(`[name=L${i}][value="3"]`).check();
    if ([6,12,15].includes(i)) await next(page);
    if (i === 6) {
      await page.locator('#back').click();
      await expect(page.locator('[name=L1][value="3"]')).toBeChecked();
      await next(page);
    }
  }
}

test('REG-003: Likert back, selection after B1 audio, portunhol, consent, reload', { tag:'@regression' }, async ({ page }) => {
  const audio:string[] = [];
  page.on('request',r => { if (r.url().includes('/audios/')) audio.push(new URL(r.url()).pathname); });
  await startFull(page,'Uso o espanhol com regularidade');
  for (const id of ['b','c','a','none','none','none','c','a']) {
    await expect(page.locator('#back')).toBeHidden();
    if (await page.locator('#listen').isVisible()) {
      await page.locator('#listen').press('Enter');
      await expect(page.locator('#listen')).toContainText('1/2',{ timeout:15000 });
    }
    await page.locator(`[name=answer][value="${id}"]`).check();
    await next(page);
  }
  expect(audio).toEqual(['/audios/B1/audio_B1-5.mp3']);
  await page.locator('#email').fill('sample@example.org');
  await page.locator('#next').click();
  await expect(page.locator('[name=consent]')).toBeVisible();
  await page.locator('[name=consent]').check();
  await next(page);
  await expect(page.locator('#level')).toHaveText('A2 → B1');
  await expect(page.locator('[data-card=friends]')).toContainText('Embarazada');
  await expect(page.locator('#send')).toBeVisible();
  await page.locator('#send').click();
  await expect(page.locator('#status')).toContainText('Prévia local');
  await page.reload();
  await expect(page.locator('#begin')).toBeEnabled();
  await expect(page.locator('#level')).toBeEmpty();
});

test('A2 through B2: download only explicitly requested recordings',async ({ page }) => {
  test.setTimeout(50000);
  const audio:string[] = [];
  page.on('request',r => { if (r.url().includes('/audios/')) audio.push(new URL(r.url()).pathname); });
  await startFull(page,'Já converso com alguma frequência');
  for (const [block,answers] of Object.entries({ A2:'cbab', B1:'bcac', B2:'cbac' })) {
    for (const id of answers) {
      await page.locator(`[name=answer][value="${id}"]`).check();
      await next(page);
    }
    await expect(page.locator('#listen')).toContainText('0/2');
    if (block !== 'B1') {
      await page.locator('#listen').click();
      await expect(page.locator('#listen')).toContainText('1/2',{ timeout:18000 });
    }
    await page.getByLabel('Não sei').check();
    await next(page);
  }
  expect(audio).toEqual(['/audios/A2/audio_A2-5.mp3','/audios/B2/audio_B2-5.mp3']);
});

test('REG-001/002/004–008: B2-1 and B2-2 mouse selection, slow submission and lost acknowledgements', { tag:'@regression' }, async ({ page }) => {
  await startFull(page,'Uso o espanhol com regularidade');
  for (const id of ['b','c','a','c','none']) {
    await page.locator(`[name=answer][value="${id}"]`).check();
    await next(page);
  }
  const attempts:string[] = [];
  let release!: () => void;
  const slow = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/__assessment',async route => {
    const { action } = route.request().postDataJSON();
    attempts.push(`${action.id}:${action.answer}`);
    if (attempts.length === 1) {
      await slow;
      return route.fulfill({ status:503 });
    }
    if (attempts.length === 3) {
      // The database committed B2-2, but the browser never received the reply.
      expect((await route.fetch()).ok()).toBe(true);
      return route.abort('connectionreset');
    }
    return route.continue();
  });
  const nextButton = page.locator('#next');
  for (const [index,prompt] of ['Después de analizar','Es importante que todos'].entries()) {
    await expect(page.locator('#question')).toContainText(prompt);
    const choices = page.locator('#options label');
    await expect(choices).toHaveCount(4);
    for (const choice of await choices.all()) {
      await choice.click();
      await expect(choice.locator('input')).toBeChecked();
    }
    await nextButton.click();
    if (index === 0) {
      await expect(nextButton).toHaveText('Enviando…');
      await expect(nextButton).toBeDisabled();
      release();
    }
    await expect(nextButton).toHaveText('Tentar novamente');
    await expect(page.locator('#error')).toContainText('confirmar o envio');
    await expect(page.getByLabel('Não sei')).toBeChecked();
    const changed = page.locator('#options input[value="c"]');
    await changed.click();
    await expect(changed).toBeChecked();
    await next(page);
  }
  await expect(page.locator('#question')).toContainText('La nueva sede');
  await expect(page.locator('#status')).toContainText('A primeira resposta já havia sido registrada');
  expect(attempts).toEqual(['B2-1:none','B2-1:c','B2-2:none','B2-2:c']);
});
