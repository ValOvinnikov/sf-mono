import { expect, type Page } from '@playwright/test';

import { messages } from './messages';

const { saveBar: SAVE_BAR } = messages;

export const expandDisclosure = async (
  page: Page,
  level: number,
  title: string,
) => {
  const trigger = page
    .getByRole('heading', { level, name: new RegExp(`^${title}`) })
    .getByRole('button');
  await trigger.waitFor();
  const collapsedTrigger = trigger.and(
    page.getByRole('button', { expanded: false }),
  );
  if (await collapsedTrigger.isVisible()) {
    await collapsedTrigger.click();
  }
};

export const saveSettings = async (page: Page) => {
  const saveBar = page.getByRole('region', { name: SAVE_BAR.regionLabel });
  await saveBar.getByRole('button', { name: SAVE_BAR.save }).click();
  await expect(saveBar).toBeHidden();
};
