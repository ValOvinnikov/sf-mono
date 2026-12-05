import { expect, type Page } from '@playwright/test';
import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';
import { ABOUT_THE_AUTHOR_MODULE_TITLE } from '@shinefold/config/starter-content/starter-module-titles';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { expectDraftSaved, publishDocument } from './helpers/content-editor';
import {
  chooseContentLanguage,
  createTranslation,
} from './helpers/content-language';
import { ctaHeadingField } from './helpers/module-sections';
import { openModule, publishModuleEverywhere } from './helpers/modules';
import {
  createLandingPage,
  landingHeadingField,
  landingTitleField,
  removePageForGood,
} from './helpers/pages';
import { expectHeadingText, expectSiteToShow } from './helpers/public-site';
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
    moduleHeading: `QA module kop ${runId}`,
  };
};

const replaceHomeModuleDutchHeading = async (page: Page, heading: string) => {
  await openModule(page, ABOUT_THE_AUTHOR_MODULE_TITLE, NL);
  const replaced = await ctaHeadingField(page).innerText();
  await ctaHeadingField(page).fill(heading);
  await expectDraftSaved(page);
  await publishModuleEverywhere(page);
  return replaced;
};

test('an owner translates a page and a module into Dutch and the site shows each language its own heading', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const { address, english, dutch, moduleHeading } = buildQaPage();
  const owner = qaPostgresOwner();
  const pagePath = routes.landingPage(address);
  const dutchHomePath = `/${LOCALE_BCP47_TAGS.NL}`;
  let originalModuleHeading: TMaybeUndefined<string>;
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

    originalModuleHeading = await replaceHomeModuleDutchHeading(
      page,
      moduleHeading,
    );

    await expectSiteToShow(
      context,
      qaSitePageUrl(owner.domain, `/${LOCALE_BCP47_TAGS.NL}${pagePath}`),
      (site) => expectHeadingText(site, dutch.heading),
    );
    await expectSiteToShow(
      context,
      qaSitePageUrl(owner.domain, dutchHomePath),
      (site) => expectHeadingText(site, moduleHeading),
    );
    await expectSiteToShow(
      context,
      qaSitePageUrl(owner.domain, pagePath),
      (site) => expectHeadingText(site, english.heading),
    );
  } finally {
    await runEveryStep([
      async () => {
        if (originalModuleHeading) {
          await replaceHomeModuleDutchHeading(page, originalModuleHeading);
        }
      },
      () => removePageForGood(page, english.title, EN),
      () => removePageForGood(page, dutch.title, NL),
    ]);
  }
});
