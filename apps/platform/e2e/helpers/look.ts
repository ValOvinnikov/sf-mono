import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import type { Page } from '@playwright/test';

import { messages } from './messages';

const { saveBar: SAVE_BAR } = messages;

export const openLookRow = async (page: Page, rowTitle: string) => {
  const trigger = page
    .getByRole('heading', { level: 3, name: new RegExp(`^${rowTitle}`) })
    .getByRole('button');
  if ((await trigger.getAttribute(ARIA_ATTRIBUTE.EXPANDED)) !== 'true') {
    await trigger.click();
  }
};

export const saveLook = async (page: Page) => {
  await page
    .getByRole('region', { name: SAVE_BAR.regionLabel })
    .getByRole('button', { name: SAVE_BAR.save })
    .click();
  await page.getByText(SAVE_BAR.allSaved).waitFor();
};
