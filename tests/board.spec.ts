import { test, expect } from '@playwright/test';
import testCases from './data/testCases.json';
import { login } from './helpers/login';

test.describe('Project board: task column and tags', () => {
  for (const tc of testCases) {
    test(`${tc.id}: "${tc.task}" is in "${tc.column}" (${tc.project})`, async ({ page }) => {
      await test.step('Log in', async () => {
        await login(page);
      });

      await test.step(`Open project "${tc.project}"`, async () => {
        await page.getByRole('button', { name: tc.project }).click();
        await expect(page.getByRole('heading', { level: 1, name: tc.project, exact: true })).toBeVisible();
      });

      const column = page
        .getByRole('heading', { level: 2, name: new RegExp(`^${tc.column}\\s*\\(\\d+\\)$`) })
        .locator('..');

      const card = column
        .getByRole('heading', { level: 3, name: tc.task, exact: true })
        .locator('..');

      await test.step(`Verify task is in "${tc.column}"`, async () => {
        await expect(card).toBeVisible();
      });

      await test.step(`Verify tags: ${tc.tags.join(', ')}`, async () => {
        await expect(card.locator('span.rounded-full')).toHaveText(tc.tags);
      });
    });
  }
});