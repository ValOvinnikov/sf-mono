import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Page } from '@playwright/test';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';

import {
  expectDraftSaved,
  openModules,
  publishDocument,
} from './helpers/content-editor';
import { removeDocumentForGood } from './helpers/content-trash';
import { openLinks, publishWebAddressLink } from './helpers/links';
import { addLibrarySection, addNewSection } from './helpers/module-picker';
import {
  addCtaButton,
  CTA_NAME,
  ctaHeadingField,
  ctaTextField,
  ctaTitleFor,
  expectPreviewToShow,
  openPageEditor,
  openSection,
  publishCopyForThisPage,
  removeCtaButton,
  sectionPanel,
} from './helpers/module-sections';
import {
  createLandingPage,
  removePageForGood,
  type TQaPage,
} from './helpers/pages';
import { expectHeadingText, expectSiteToShow } from './helpers/public-site';
import { qaPostgresOwner, qaSitePageUrl } from './helpers/qa-env';
import { selectPhraseOnCaretLine } from './helpers/rich-text';
import { runEveryStep } from './helpers/run-every-step';
import { test } from './helpers/test';

const tPublish = makeEnTranslator('contentEditor.publish');
const { EN } = LOCALE_ISO_CODES;
const BOLD_SHORTCUT = 'ControlOrMeta+b';
const BOLD_WORD = 'today';
const TEXT_LINE = `Start your trial ${BOLD_WORD} and cancel any time.`;

const buildQaPage = (runId: number, name: string): TQaPage => ({
  title: `QA modules ${name} ${runId}`,
  address: `qa-modules-${name}-${runId}`,
  heading: `QA modules ${name} heading ${runId}`,
});

const landingPageUrl = (domain: string, { address }: TQaPage) =>
  qaSitePageUrl(domain, routes.landingPage(address));

const takeButtonOffSection = async (
  page: Page,
  pageTitle: string,
  sectionTitle: string,
) => {
  if (!(await openPageEditor(page, pageTitle))) return;
  await openSection(page, sectionTitle);
  await removeCtaButton(sectionPanel(page, sectionTitle));
  await expectDraftSaved(page);
  await publishDocument(page);
};

test('an owner adds a call to action to a page and sees it in the preview and on the site', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const runId = Date.now();
  const qaPage = buildQaPage(runId, 'cta');
  const sectionTitle = ctaTitleFor(qaPage.title);
  const sectionHeading = `QA call to action ${runId}`;
  const link = {
    title: `QA button link ${runId}`,
    label: `QA button ${runId}`,
    url: `https://example.com/qa-button-${runId}`,
  };
  const owner = qaPostgresOwner();
  await openOwnerDashboard(owner);

  try {
    await publishWebAddressLink(page, link);
    await createLandingPage(page, qaPage);
    const section = await addNewSection(page, CTA_NAME, sectionTitle);
    await ctaHeadingField(section).fill(sectionHeading);
    await ctaTextField(section).click();
    await page.keyboard.type(TEXT_LINE);
    await selectPhraseOnCaretLine(page, TEXT_LINE, BOLD_WORD);
    await page.keyboard.press(BOLD_SHORTCUT);
    await addCtaButton(section, link.title);
    await expectDraftSaved(page);
    await expectPreviewToShow(page, qaPage.title, sectionHeading);

    await page.reload();
    await expect(sectionPanel(page, sectionTitle)).toBeAttached();
    await publishDocument(page);

    await expectSiteToShow(
      context,
      landingPageUrl(owner.domain, qaPage),
      async (site) => {
        await expectHeadingText(site, sectionHeading);
        await expect(
          site.getByRole('strong').filter({ hasText: BOLD_WORD }),
        ).toBeVisible();
        await expect(
          site.getByRole('link', { name: link.label, exact: true }),
        ).toBeVisible();
      },
    );
  } finally {
    await runEveryStep([
      () => takeButtonOffSection(page, qaPage.title, sectionTitle),
      () => removePageForGood(page, qaPage.title, EN),
      () => removeDocumentForGood(page, openModules, sectionTitle),
      () => removeDocumentForGood(page, openLinks, link.title),
    ]);
  }
});

test('an owner copies a library module edited on a second page, and the first page keeps its heading', async ({
  page,
  context,
  openOwnerDashboard,
}) => {
  test.slow();
  const runId = Date.now();
  const firstPage = buildQaPage(runId, 'first');
  const secondPage = buildQaPage(runId, 'second');
  const sectionTitle = ctaTitleFor(firstPage.title);
  const firstHeading = `QA shared call to action ${runId}`;
  const copyHeading = `QA copied call to action ${runId}`;
  const owner = qaPostgresOwner();
  await openOwnerDashboard(owner);

  try {
    await createLandingPage(page, firstPage);
    const section = await addNewSection(page, CTA_NAME, sectionTitle);
    await ctaHeadingField(section).fill(firstHeading);
    await expectDraftSaved(page);
    await publishDocument(page);

    await createLandingPage(page, secondPage);
    const shared = await addLibrarySection(page, sectionTitle);
    await ctaHeadingField(shared).fill(copyHeading);
    await expectDraftSaved(page);
    await publishCopyForThisPage(page, 1);

    await expectSiteToShow(
      context,
      landingPageUrl(owner.domain, secondPage),
      (site) => expectHeadingText(site, copyHeading),
    );
    await expectSiteToShow(
      context,
      landingPageUrl(owner.domain, firstPage),
      (site) => expectHeadingText(site, firstHeading),
    );
  } finally {
    await runEveryStep([
      () => removePageForGood(page, secondPage.title, EN),
      () => removePageForGood(page, firstPage.title, EN),
      () => removeDocumentForGood(page, openModules, sectionTitle),
      () =>
        removeDocumentForGood(
          page,
          openModules,
          tPublish('copyTitle', { title: sectionTitle }),
        ),
    ]);
  }
});
