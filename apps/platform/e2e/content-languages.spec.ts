import { expect, type Page } from '@playwright/test';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';

import { expectDraftSaved, publishDocument } from './helpers/content-editor';
import {
  chooseContentLanguage,
  createTranslation,
} from './helpers/content-language';
import {
  createLandingPage,
  landingHeadingField,
  landingTitleField,
  removePageForGood,
} from './helpers/pages';
import { expectSiteToShow } from './helpers/public-site';
import { qaPostgresOwner, qaSitePageUrl } from './helpers/qa-env';
import { runEveryStep } from './helpers/run-every-step';
import { test } from './helpers/test';

const { EN, NL } = LOCALE_ISO_CODES;

const buildQaPage = () => {
  const runId = Date.now();
  return {
    address: `qa-page-${runId}`,
    english: { title: `QA page ${runId}`, heading: `QA heading ${runId}` },
    dutch: { title: `QA pagina ${runId}`, heading: `QA kop ${runId}` },
  };
};

const expectHeading = (site: Page, heading: string) =>
  expect(site.getByText(heading, { exact: true })).toBeVisible();

test('an owner translates a page into Dutch and the site shows each language its own heading', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const { address, english, dutch } = buildQaPage();
  const owner = qaPostgresOwner();
  const pagePath = routes.landingPage(address);
  await openOwnerDashboard(owner);

  try {
    await createLandingPage(page, { ...english, address });
    await publishDocument(page);

    await chooseContentLanguage(page, NL);
    await createTranslation(page, NL);
    await expect(landingHeadingField(page)).toHaveValue(english.heading);
    await landingTitleField(page).fill(dutch.title);
    await landingHeadingField(page).fill(dutch.heading);
    await expectDraftSaved(page);
    await page.reload();
    await expect(landingHeadingField(page)).toHaveValue(dutch.heading);
    await publishDocument(page);

    await expectSiteToShow(
      context,
      qaSitePageUrl(owner.domain, `/${LOCALE_BCP47_TAGS.NL}${pagePath}`),
      (site) => expectHeading(site, dutch.heading),
    );
    await expectSiteToShow(
      context,
      qaSitePageUrl(owner.domain, pagePath),
      (site) => expectHeading(site, english.heading),
    );
  } finally {
    await runEveryStep([
      () => removePageForGood(page, english.title, EN),
      () => removePageForGood(page, dutch.title, NL),
    ]);
  }
});
