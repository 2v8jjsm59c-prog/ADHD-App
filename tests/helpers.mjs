import { expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

export const KEY = 'tinywins.v1';
export const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));

// Open the app, optionally with saved data already on the "phone".
export async function open(page, state) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  if (state) {
    await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, state]);
    await page.reload();
  }
  return errors;
}

export const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
export const titles = async page => (await saved(page)).tasks.map(t => t.title);

export async function addTasks(page, list) {
  for (const title of list) {
    await page.fill('#captureInput', title);
    await page.press('#captureInput', 'Enter');
  }
}

// A task card whose *name* contains the text (not its hint line, badges or steps).
export const card = (page, text) =>
  page.locator('.task').filter({ has: page.locator('.task-title > div:first-child', { hasText: text }) }).first();
export async function openCard(page, text) {
  await card(page, text).locator('.task-title').click();
  await expect(card(page, text).locator('.steps')).toBeVisible();
}
export const listOrder = page => page.locator('#todayList .task-title > div:first-child, #restList .task-title > div:first-child').allTextContents();
