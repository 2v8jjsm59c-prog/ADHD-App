import { test, expect } from '@playwright/test';
import { open, fixture } from './helpers.mjs';

test('no screen scrolls sideways on a small iPhone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const errors = await open(page, fixture('state-v1.json'));
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(await overflow(), 'list').toBe(false);
  await page.click('#viewOverview');
  expect(await overflow(), 'overview').toBe(false);
  await page.click('nav [data-view=focus]');
  expect(await overflow(), 'focus').toBe(false);
  await page.click('nav [data-view=wins]');
  expect(await overflow(), 'wins').toBe(false);
  expect(errors).toEqual([]);
});
