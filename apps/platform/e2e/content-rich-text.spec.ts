import { KEY } from '@platform/constants/keyboard';
import { expect, type Page } from '@playwright/test';
import type { TMaybeUndefined } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';

import {
  contentRow,
  expectDraftSaved,
  fieldByLabel,
  publishDocument,
  PUBLISHED_STATUS,
} from './helpers/content-editor';
import { removeDocumentForGood } from './helpers/content-trash';
import {
  createFaqEntry,
  FAQ_ANSWER_LABEL,
  openReusableBlocks,
} from './helpers/faq';
import { openLinks } from './helpers/links';
import { createPerson, openPeople, PERSON_BIO_LABEL } from './helpers/people';
import { qaPostgresOwner } from './helpers/qa-env';
import {
  expectWebAddressLinkKept,
  linkedText,
  linkToFirstPage,
  linkToWebAddressInNewTab,
  pressToolbarToggle,
  selectPhraseOnCaretLine,
  type TChosenPageLink,
} from './helpers/rich-text';
import { test } from './helpers/test';

const ITALIC_SHORTCUT = 'ControlOrMeta+i';
const BOLD_WORD = 'boldly';
const ITALIC_WORD = 'gently';
const LINKED_PHRASE = 'linked ideas';
const BIO = `Writes ${BOLD_WORD}, edits ${ITALIC_WORD} and shares ${LINKED_PHRASE}.`;
const FIRST_STEP = 'First step';
const SECOND_STEP = 'Second step';
const GUIDE_PHRASE = 'QA guide';
const GUIDE_LINE = `Read the ${GUIDE_PHRASE}.`;

const runEveryStep = async (steps: readonly (() => Promise<void>)[]) => {
  const failures: unknown[] = [];
  for (const step of steps) {
    await step().catch((error: unknown) => failures.push(error));
  }
  if (hasLength(failures)) throw new AggregateError(failures);
};

const expectPublishedLink = async (page: Page, title: string) => {
  await openLinks(page);
  await expect(contentRow(page, title)).toContainText(PUBLISHED_STATUS);
};

test('an owner formats and links a bio and an FAQ answer that survive publish and reload', async ({
  page,
  openOwnerDashboard,
}) => {
  test.slow();
  const runId = Date.now();
  const personName = `QA person ${runId}`;
  const faq = { title: `QA FAQ ${runId}`, question: `QA question ${runId}?` };
  const guidePath = `qa-guide-${runId}`;
  const guideUrl = `https://example.com/${guidePath}`;
  const guideLinkTitle = `example.com/${guidePath}`;
  let pageLink: TMaybeUndefined<TChosenPageLink>;
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await openPeople(page);
    await createPerson(page, personName);
    const bio = fieldByLabel(page, PERSON_BIO_LABEL);
    await bio.click();
    await page.keyboard.type(BIO);
    await selectPhraseOnCaretLine(page, BIO, BOLD_WORD);
    await pressToolbarToggle(page, 'bold');
    await selectPhraseOnCaretLine(page, BIO, ITALIC_WORD);
    await page.keyboard.press(ITALIC_SHORTCUT);
    await selectPhraseOnCaretLine(page, BIO, LINKED_PHRASE);
    pageLink = await linkToFirstPage(page);
    await expectDraftSaved(page);
    await publishDocument(page);
    await page.reload();
    await expect(bio.getByRole('strong')).toHaveText(BOLD_WORD);
    await expect(bio.getByRole('emphasis')).toHaveText(ITALIC_WORD);
    await expect(linkedText(bio)).toHaveText(LINKED_PHRASE);
    await expectPublishedLink(page, pageLink.pageTitle);

    await openReusableBlocks(page);
    await createFaqEntry(page, faq);
    const answer = fieldByLabel(page, FAQ_ANSWER_LABEL);
    await answer.click();
    await page.keyboard.type(FIRST_STEP);
    await pressToolbarToggle(page, 'bulletList');
    await page.keyboard.press(KEY.ENTER);
    await page.keyboard.type(SECOND_STEP);
    await page.keyboard.press(KEY.ENTER);
    await pressToolbarToggle(page, 'bulletList');
    await page.keyboard.type(GUIDE_LINE);
    await selectPhraseOnCaretLine(page, GUIDE_LINE, GUIDE_PHRASE);
    await linkToWebAddressInNewTab(page, guideUrl);
    await expectDraftSaved(page);
    await publishDocument(page);
    await page.reload();
    await expect(answer.getByRole('listitem')).toHaveText([
      FIRST_STEP,
      SECOND_STEP,
    ]);
    await expect(linkedText(answer)).toHaveText(GUIDE_PHRASE);
    await expectWebAddressLinkKept(page, answer, guideUrl);
    await expectPublishedLink(page, guideLinkTitle);
  } finally {
    await runEveryStep([
      () => removeDocumentForGood(page, openPeople, personName),
      () => removeDocumentForGood(page, openReusableBlocks, faq.title),
      () => removeDocumentForGood(page, openLinks, guideLinkTitle),
      async () => {
        if (pageLink && !pageLink.isReused) {
          await removeDocumentForGood(page, openLinks, pageLink.pageTitle);
        }
      },
    ]);
  }
});
