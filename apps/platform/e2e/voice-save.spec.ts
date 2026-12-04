import { expect } from '@playwright/test';
import { VOICE_SURFACE } from '@shinefold/config';

import { messages } from './helpers/messages';
import { expectSiteToShow } from './helpers/public-site';
import { qaScratchOwner, qaSiteUrl } from './helpers/qa-env';
import { expandDisclosure, saveSettings } from './helpers/settings-form';
import { openSidebarPage, test } from './helpers/test';

const {
  voiceSections: VOICE_SECTIONS,
  voiceSurfaces: VOICE_SURFACES,
  voiceFieldLabels: VOICE_FIELD_LABELS,
  fieldStatus: FIELD_STATUS,
} = messages;
const SECTION_HEADING_LEVEL = 2;
const MISSING_PAGE_PATH = 'qa-missing-page';

test('a saved Not found heading reaches the site and its default returns on reset', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  const owner = qaScratchOwner();
  const missingPageUrl = `${qaSiteUrl(owner.domain)}${MISSING_PAGE_PATH}`;
  const wording = `QA heading ${Date.now()}`;
  await openOwnerDashboard(owner);
  await openSidebarPage(page, messages.navSections.voice);
  const openErrorPages = () =>
    expandDisclosure(page, SECTION_HEADING_LEVEL, VOICE_SECTIONS.ERROR_PAGES);
  await openErrorPages();
  const notFoundCard = page.getByRole('region', {
    name: VOICE_SURFACES[VOICE_SURFACE.NOT_FOUND],
    exact: true,
  });
  const headingInput = notFoundCard.getByRole('textbox', {
    name: VOICE_FIELD_LABELS.notFoundHeading,
    exact: true,
  });
  const savedHeading = await headingInput.inputValue();
  const siteHeading = (text: string) =>
    expectSiteToShow(context, missingPageUrl, (site) =>
      expect(site.getByRole('heading', { level: 1 })).toHaveText(text),
    );

  try {
    await headingInput.fill(wording);
    await saveSettings(page);
    await siteHeading(wording);

    await notFoundCard
      .getByRole('button', { name: FIELD_STATUS.reset, exact: true })
      .click();
    const defaultHeading = await headingInput.inputValue();
    await saveSettings(page);
    await siteHeading(defaultHeading);
  } finally {
    await page.reload();
    await openErrorPages();
    if ((await headingInput.inputValue()) !== savedHeading) {
      await headingInput.fill(savedHeading);
      await saveSettings(page);
    }
  }
});
