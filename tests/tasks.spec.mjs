import { test, expect } from '@playwright/test';
import { open, saved, titles, addTasks, card, openCard } from './helpers.mjs';

test('break a task into steps, tick them off, and finish the task', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Holiday prep']);
  await openCard(page, 'Holiday prep');
  await page.fill('.add-step input', 'Book flights');
  await page.press('.add-step input', 'Enter');
  await page.locator('.chip', { hasText: 'Make the call' }).click();
  await expect(page.locator('.step')).toHaveCount(2);

  await page.locator('.step .check').nth(0).click();
  await page.locator('.step .check').nth(1).click();
  await expect(page.getByText('All steps done!')).toBeVisible();
  await page.getByRole('button', { name: 'Yes, mark it done!' }).click();

  const s = await saved(page);
  expect(s.tasks).toHaveLength(0);
  expect(s.log.map(l => l.kind)).toEqual(['task', 'step', 'step']);
  expect(s.xp).toBe(45);
});

test('delete a task, then undo', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Keep me', 'Delete me']);
  await openCard(page, 'Delete me');
  await card(page, 'Delete me').getByRole('button', { name: 'Delete' }).click();
  expect(await titles(page)).toEqual(['Keep me']);
  await page.locator('#toast button', { hasText: 'Undo' }).click();
  expect(await titles(page)).toEqual(['Delete me', 'Keep me']);
});

test('Today is limited to three tasks', async ({ page }) => {
  await open(page);
  await addTasks(page, ['A', 'B', 'C', 'D']);
  for (const t of ['A', 'B', 'C', 'D']) await card(page, t).locator('.star').click();
  await expect(page.locator('#todayList .task')).toHaveCount(3);
  await expect(page.locator('#toast')).toContainText('Max 3');
});

test('edit a task from the pencil, the Edit button, Overview and Focus', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Renw pasport']);
  await openCard(page, 'Renw pasport');

  await card(page, 'Renw pasport').locator('.icon-btn.edit').click();
  await expect(page.locator('.edit-ta')).toBeFocused();
  await page.fill('.edit-ta', 'Renew passport');
  await page.getByRole('button', { name: 'Save' }).click();
  expect(await titles(page)).toEqual(['Renew passport']);

  // Cancel discards, blank is refused
  await card(page, 'Renew passport').getByRole('button', { name: '✏️ Edit' }).click();
  await page.fill('.edit-ta', 'nope');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await card(page, 'Renew passport').locator('.icon-btn.edit').click();
  await page.fill('.edit-ta', '  ');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('.edit-ta')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  expect(await titles(page)).toEqual(['Renew passport']);

  // From an Overview tag; Enter saves
  await page.click('#viewOverview');
  await page.locator('.ov').first().click();
  await page.locator('.overlay').getByRole('button', { name: '✏️ Edit' }).click();
  await page.fill('.edit-ta', 'Renew passport online');
  await page.press('.edit-ta', 'Enter');
  expect(await titles(page)).toEqual(['Renew passport online']);
});

test('tap a step to edit it in place', async ({ page }) => {
  await open(page);
  await addTasks(page, ['Holiday prep']);
  await openCard(page, 'Holiday prep');
  await page.fill('.add-step input', 'book flihgts');
  await page.press('.add-step input', 'Enter');
  await page.locator('.step-title').click();
  await page.keyboard.type('book flights');
  await page.keyboard.press('Enter');
  expect((await saved(page)).tasks[0].steps[0].title).toBe('book flights');
});
