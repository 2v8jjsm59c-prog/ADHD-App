import { test, expect } from '@playwright/test';
import { open, saved, addTasks, card, openCard, listOrder } from './helpers.mjs';

async function rate(page, title, criterion, option) {
  if (!(await card(page, title).locator('.rate').count())) await openCard(page, title);
  await card(page, title).locator('.rate .seg').nth(criterion).locator('button').nth(option).click();
}
const close = (page, title) => card(page, title).locator('.task-title').click();

test('ratings show as badges and drive each sort order', async ({ page }) => {
  const day = 864e5, now = Date.now();
  const t = (id, title, ageDays, r) => ({ id, title, created: now - ageDays * day, today: false, steps: [], ...r });
  await open(page, {
    tasks: [
      t('a', 'Renew passport', 1, { imp: 3, urg: 3 }),            // smart 21
      t('b', 'Reply to school email', 2, { effort: 1 }),           // smart 16.5
      t('c', 'Plan Q4 strategy', 3, { imp: 3, urg: 1, effort: 3 }),// smart 13.5
      t('d', 'Book haircut', 4, { imp: 1, urg: 1, effort: 1 }),    // smart 10.5
    ],
    log: [], xp: 0, streak: { last: null, count: 0 }, settings: { goal: 3, sound: false, sort: 'smart' }, focus: null,
  });
  await expect(card(page, 'Renew passport').locator('.badge')).toHaveText(['❗ Important', '⏰ ASAP']);
  await expect(card(page, 'Reply to school email').locator('.badge')).toHaveText(['⚡ Quick']);

  const expected = {
    smart: ['Renew passport', 'Reply to school email', 'Plan Q4 strategy', 'Book haircut'],
    imp: ['Renew passport', 'Plan Q4 strategy', 'Reply to school email', 'Book haircut'],
    urg: ['Renew passport', 'Reply to school email', 'Plan Q4 strategy', 'Book haircut'],
    easy: ['Reply to school email', 'Book haircut', 'Renew passport', 'Plan Q4 strategy'],
    quickwins: ['Renew passport', 'Reply to school email', 'Plan Q4 strategy', 'Book haircut'],
    newest: ['Renew passport', 'Reply to school email', 'Plan Q4 strategy', 'Book haircut'],
    oldest: ['Book haircut', 'Plan Q4 strategy', 'Reply to school email', 'Renew passport'],
  };
  for (const [sort, order] of Object.entries(expected)) {
    await page.selectOption('#sortSelect', sort);
    expect(await listOrder(page), sort).toEqual(order);
  }
  await page.reload();
  await expect(page.locator('#sortSelect')).toHaveValue('oldest');
});

test('tapping a rating again clears it', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Task']);
  await rate(page, 'Task', 0, 2);
  await rate(page, 'Task', 0, 2);
  expect((await saved(page)).tasks[0].imp).toBeNull();
});

test('the list does not jump while a task is being rated; it re-sorts when closed', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Alpha', 'Bravo', 'Charlie']);
  const before = await listOrder(page);
  const bottom = before.at(-1);
  await rate(page, bottom, 0, 2);
  await rate(page, bottom, 1, 2);
  expect(await listOrder(page)).toEqual(before);
  await close(page, bottom);
  expect((await listOrder(page))[0]).toBe(bottom);
});

test('Overview shows short coloured tags with options on tap', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Need to call the plumber about the boiler', 'Book flights for half term']);
  await rate(page, 'Book flights', 1, 2); await close(page, 'Book flights');
  await page.click('#viewOverview');
  await expect(page.locator('.ov-t')).toHaveText(['Book flights half term', 'Call plumber boiler']);
  await expect(page.locator('.ov.hot')).toHaveCount(1);
  await expect(page.locator('.ov:not(.hot):not(.warm)')).toHaveCount(1); // unrated tasks are not coloured

  await page.locator('.ov', { hasText: 'Call plumber' }).click();
  for (const name of ['🚀 Start: 2 min', '✓ Done', '★ Add to Today', '✏️ Edit', 'Open details'])
    await expect(page.locator('.overlay').getByRole('button', { name })).toBeVisible();
  await page.locator('.overlay').getByRole('button', { name: 'Open details' }).click();
  await expect(page.locator('#viewList')).toHaveClass(/on/);
  await expect(card(page, 'plumber').locator('.rate')).toBeVisible();

  // A custom short label overrides the automatic one
  await card(page, 'plumber').locator('.rate input').fill('Boiler');
  await card(page, 'plumber').locator('.rate input').press('Enter');
  await page.click('#viewOverview');
  await expect(page.locator('.ov-t', { hasText: 'Boiler' })).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#viewOverview')).toHaveClass(/on/);
});
