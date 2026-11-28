import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { open, saved, fixture } from './helpers.mjs';

test('data saved by the current version loads intact', async ({ page }) => {
  const state = fixture('state-v1.json');
  const errors = await open(page, state);
  await expect(page.locator('.task')).toHaveCount(4);
  const s = await saved(page);
  expect(s.tasks).toEqual(state.tasks);
  expect(s.log).toEqual(state.log);
  await expect(page.locator('#viewList')).toHaveClass(/on/); // settings added later get defaults
  await page.click('nav [data-view=wins]');
  await expect(page.locator('#statTotal')).toHaveText('2'); // starts are not counted as wins
  await expect(page.locator('#logList .log-item')).toHaveCount(3);
  await expect(page.locator('#logList')).toContainText('Started: Find last bill');
  expect(errors).toEqual([]);
});

test('export backup contains everything, and import restores it', async ({ page }) => {
  await open(page, fixture('state-v1.json'));
  await page.click('nav [data-view=wins]');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
  expect(download.suggestedFilename()).toMatch(/^tinywins-\d{4}-\d{2}-\d{2}\.json$/);
  const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
  const original = fixture('state-v1.json');
  expect(exported.tasks).toEqual(original.tasks);
  expect(exported.log).toEqual(original.log);
  expect(exported.xp).toBe(original.xp);
  expect(exported.settings).toMatchObject(original.settings);

  // Wipe, then restore from the file
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('.task')).toHaveCount(0);
  await page.click('nav [data-view=wins]');
  await page.setInputFiles('#importFile', { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(exported)) });
  await expect(page.locator('#toast')).toContainText('Backup restored');
  expect((await saved(page)).tasks).toEqual(exported.tasks);
});

test('importing a file that is not a backup changes nothing', async ({ page }) => {
  await open(page, fixture('state-v1.json'));
  await page.click('nav [data-view=wins]');
  await page.setInputFiles('#importFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(page.locator('#toast')).toContainText("didn't look like a backup");
  expect((await saved(page)).tasks).toHaveLength(4);
});
