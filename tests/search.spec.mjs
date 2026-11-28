import { test, expect } from '@playwright/test';
import { open, fixture } from './helpers.mjs';

test('search matches titles, steps and finished items, ignoring case and accents', async ({ page }) => {
  const state = fixture('state-v1.json');
  state.tasks.push({ id: 'c', title: 'Pay café bill', created: 1, today: false, steps: [] });
  await open(page, state);
  await page.click('#searchBtn');
  const shown = () => page.locator('#todayList .task-title > div:first-child, #restList .task-title > div:first-child').allTextContents();

  await page.fill('#searchInput', 'TARIFFS');
  expect(await shown()).toEqual(['Switch energy supplier']);
  await expect(page.locator('.task-meta mark')).toHaveText('tariffs');

  await page.fill('#searchInput', 'cafe');
  expect(await shown()).toEqual(['Pay café bill']);

  await page.fill('#searchInput', 'haircut');
  expect(await shown()).toEqual([]);
  await expect(page.locator('#doneList .log-item')).toContainText('Book haircut');

  await page.click('#searchClose');
  await expect(page.locator('.task')).toHaveCount(5);
  await expect(page.locator('#startCard')).toBeVisible();
});
