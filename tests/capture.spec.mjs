import { test, expect } from '@playwright/test';
import { open, saved, titles, addTasks } from './helpers.mjs';

test('quick add captures tasks and keeps them after a restart', async ({ page }) => {
  const errors = await open(page);
  await addTasks(page, ['Renew passport', 'Call mum']);
  await expect(page.locator('#restList .task')).toHaveCount(2);
  await page.reload();
  expect(await titles(page)).toEqual(['Call mum', 'Renew passport']);
  expect(errors).toEqual([]);
});

test('blank input adds nothing', async ({ page }) => {
  await open(page);
  await page.fill('#captureInput', '   ');
  await page.press('#captureInput', 'Enter');
  await expect(page.locator('.task')).toHaveCount(0);
});

test('paste a list: bullets, numbering, steps, ticked items and headings', async ({ page }) => {
  await open(page);
  await page.click('#bulkBtn');
  await page.fill('.bulk textarea', [
    '- Buy milk', '1. Fix bike', '- [x] Already done', '☐ Renew car insurance',
    'Holiday prep:', '- book flights', '- check passports',
    'Garage clear-out', '    sort tools',
  ].join('\n'));
  await expect(page.locator('.bulk .count')).toHaveText('5 tasks, 3 steps');
  await page.locator('.bulk .btn:not(.ghost)').click();
  const s = await saved(page);
  expect(s.tasks.map(t => [t.title, t.steps.map(x => x.title)])).toEqual([
    ['Buy milk', []], ['Fix bike', []], ['Renew car insurance', []],
    ['Holiday prep', ['book flights', 'check passports']], ['Garage clear-out', ['sort tools']],
  ]);
});

test('pasting several lines into the quick-add box opens the list importer', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.setData('text/plain', 'One\nTwo');
    document.querySelector('#captureInput').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await expect(page.locator('.bulk textarea')).toHaveValue('One\nTwo');
});

test('import from a CSV file uses the first column and skips the header', async ({ page }) => {
  await open(page);
  await page.click('#bulkBtn');
  await page.setInputFiles('.bulk input[type=file]', {
    name: 'list.csv', mimeType: 'text/csv',
    buffer: Buffer.from('Task,Due\n"Call plumber, re boiler",Mon\nPay school trip,Fri\n'),
  });
  await expect(page.locator('.bulk .preview > div')).toHaveText(['○ Call plumber, re boiler', '○ Pay school trip']);
});
