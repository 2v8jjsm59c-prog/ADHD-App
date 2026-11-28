import { test, expect } from '@playwright/test';
import { open, saved, fixture, addTasks, card } from './helpers.mjs';

test('first physical move → 3-2-1 → 2-minute timer → keep going → done', async ({ page }) => {
  await page.clock.install();
  await open(page);
  await addTasks(page, ['Sort out car insurance renewal']);
  await page.locator('.sc-go').click();

  // The task is the most prominent thing; the question sits below it
  await expect(page.locator('.taskbox b')).toHaveText('Sort out car insurance renewal');
  await expect(page.locator('h2.question')).toHaveText("What's the very first physical move?");

  await page.locator('#focusRoot .chip', { hasText: 'Find the document' }).click();
  await expect(page.locator('.launch .count')).toBeVisible();
  await page.clock.runFor(2500);
  await expect(page.locator('#focusRoot h1')).toHaveText('Find the document');
  await expect(page.locator('.timer .t small')).toHaveText('of 2 min');

  let s = await saved(page);
  expect(s.log.filter(l => l.kind === 'start')).toHaveLength(1); // starting is rewarded
  expect(s.tasks[0].steps.map(x => x.title)).toEqual(['Find the document']);

  await page.clock.runFor(121_000);
  await expect(page.locator('.timer .t small')).toHaveText('you started!');
  await page.getByRole('button', { name: 'Keep going: 10 min' }).click();
  await expect(page.locator('.timer .t small')).toHaveText('of 10 min');
  expect((await saved(page)).log.filter(l => l.kind === 'start')).toHaveLength(1); // not rewarded twice

  await page.getByRole('button', { name: '✓ Done!' }).click();
  await page.clock.runFor(1000);
  await expect(page.getByText('Every step done!')).toBeVisible();
  await page.getByRole('button', { name: "Not yet. What's next?" }).click();
  await expect(page.locator('h2.question')).toHaveText("Nice. What's the next physical move?");
});

test('a task with steps focuses on the next step; Edit changes that step', async ({ page }) => {
  await open(page, fixture('state-v1.json'));
  await card(page, 'Switch energy supplier').getByRole('button', { name: 'Focus on this' }).click();
  await expect(page.locator('#focusRoot h1')).toHaveText('Compare tariffs');
  await expect(page.locator('#focusRoot .parent')).toHaveText('Part of: Switch energy supplier');
  await page.locator('#focusRoot').getByRole('button', { name: '✏️ Edit' }).click();
  await page.fill('.edit-ta', 'Compare tariffs on Uswitch');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('#focusRoot h1')).toHaveText('Compare tariffs on Uswitch');
});

test("I'm stuck: too big asks for a smaller move; no energy swaps to the easiest task", async ({ page }) => {
  await open(page, fixture('state-v1.json'));
  await card(page, 'Switch energy supplier').getByRole('button', { name: 'Focus on this' }).click();
  await page.getByRole('button', { name: "🧱 I'm stuck" }).click();
  await page.getByRole('button', { name: '🐘 It feels too big' }).click();
  await expect(page.locator('h2.question')).toHaveText("Smaller. What's the very first physical move?");

  await page.click('nav [data-view=tasks]');
  await expect(page.locator('.sc-what')).toHaveText('Renew passport'); // Today task comes first
  await page.locator('.startcard').getByRole('button', { name: "🧱 I'm stuck" }).click();
  await page.getByRole('button', { name: '🪫 No energy. Give me an easy one' }).click();
  await expect(page.locator('.taskbox b')).toHaveText('Call mum');
});

test('stopping after starting is fine and clears the session', async ({ page }) => {
  await page.clock.install();
  await open(page, fixture('state-v1.json'));
  await card(page, 'Switch energy supplier').getByRole('button', { name: 'Focus on this' }).click();
  await page.getByRole('button', { name: '🚀 Just start: 2 min' }).click();
  await page.clock.runFor(2500);
  await page.getByRole('button', { name: 'Stop' }).click();
  expect((await saved(page)).focus).toBeNull();
  await expect(page.getByText('Pick one thing. Just one.')).toBeVisible();
});
