import type { Locator, Page } from '@playwright/test';

import { startsWith } from './text-match';

export const chooseCandidate = async (
  page: Page,
  label: string,
  title: string,
  scope: Page | Locator = page,
) => {
  await scope.getByRole('combobox', { name: startsWith(label) }).click();
  await page
    .getByRole('listbox')
    .getByRole('option')
    .filter({ has: page.getByText(title, { exact: true }) })
    .click();
};
