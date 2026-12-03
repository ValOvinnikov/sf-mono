import { expect } from '@playwright/test';

import { openLookRow } from './helpers/look';
import { messages } from './helpers/messages';
import { qaFreeOwner } from './helpers/qa-env';
import { openSidebarPage, test } from './helpers/test';
import { startsWith } from './helpers/text-match';

const { lookForm: LOOK_FORM, growthBadge: GROWTH_BADGE } = messages;

test('a Free owner sees the heading font locked to Growth', async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaFreeOwner());
  await openSidebarPage(page, messages.navSections.look);

  await openLookRow(page, LOOK_FORM.typeHeading);
  const headingFont = page.getByRole('combobox', {
    name: startsWith(LOOK_FORM.headingFontLabel),
  });

  await expect(headingFont).toBeDisabled();
  await expect(headingFont).toHaveAccessibleDescription(
    `${GROWTH_BADGE.label} ${GROWTH_BADGE.planNote}`,
  );
});
