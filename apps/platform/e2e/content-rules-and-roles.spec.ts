import { KEY } from '@platform/constants/keyboard';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { contentTypeNames } from '@platform/utils/untitled-content-title/untitled-content-title';
import { expect, type Page } from '@playwright/test';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';

import {
  confirmDialog,
  contentRow,
  DELETE_LABEL,
  expectDraftSaved,
  fieldByLabel,
  moveOpenDocumentToTrash,
  moveRowToTrash,
  openMoreSection,
  openPages,
  publishDocument,
  rowActionsButton,
  tEditor,
} from './helpers/content-editor';
import {
  deleteForeverIfTrashed,
  openTrash,
  removeDocumentForGood,
  restoreFromTrash,
} from './helpers/content-trash';
import { openLinks } from './helpers/links';
import { openPageEditor } from './helpers/module-sections';
import {
  addMenuItemButton,
  addMenuItemToPage,
  MENU_OWNER_ONLY_NOTICE,
  openNavigation,
  removeMenuItem,
} from './helpers/navigation';
import {
  createLandingPage,
  removePageForGood,
  type TQaPage,
} from './helpers/pages';
import {
  buildQaPost,
  createPost,
  openPosts,
  readPostAddress,
} from './helpers/posts';
import { qaPostgresEditor, qaPostgresOwner } from './helpers/qa-env';
import { runEveryStep } from './helpers/run-every-step';
import { test } from './helpers/test';

const { EN } = LOCALE_ISO_CODES;
const SLUG_LABEL = 'slug.label';
const POST_TYPE = 'page_post';
const tModel = makeEnTranslator('contentModel');
const tPostFields = makeEnTranslator('contentModel.page_post.fields');
const tLandingFields = makeEnTranslator('contentModel.page_landing.fields');
const tTrash = makeEnTranslator('contentTrash');
const tList = makeEnTranslator('contentList');
const DUPLICATE_ADDRESS_PROBLEM = tModel('rules.SLUG_UNIQUE_IN_LANGUAGE', {
  ...contentTypeNames(tModel, POST_TYPE),
});

const REDIRECT_ON_PUBLISH_PENDING = {
  type: 'issue',
  description: 'Needs the redirect on publish from #8525 (PR #8973) on dev',
};

const buildQaRulesPage = (runId: number, name: string): TQaPage => ({
  title: `QA rules ${name} ${runId}`,
  address: `qa-rules-${name}-${runId}`,
  heading: `QA rules ${name} heading ${runId}`,
});

const publishButton = (page: Page) =>
  page.getByRole('button', {
    name: tEditor('publish.publishAction'),
    exact: true,
  });

const postAddressField = (page: Page) =>
  fieldByLabel(page, tPostFields(SLUG_LABEL));

const openDocumentFromList = async (page: Page, title: string) => {
  await page
    .getByRole('main')
    .getByRole('link', { name: title, exact: true })
    .click();
};

test('an editor cannot change the menu or delete a page but can trash a post', async ({
  page,
  openOwnerDashboard,
}) => {
  test.slow();
  const qaPage = buildQaRulesPage(Date.now(), 'limits');
  const post = buildQaPost();
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await createLandingPage(page, qaPage);
    await openPosts(page);
    await createPost(page, post);

    await openOwnerDashboard(qaPostgresEditor());
    await openNavigation(page);
    await expect(page.getByText(MENU_OWNER_ONLY_NOTICE)).toBeVisible();
    await expect(addMenuItemButton(page)).toHaveCount(0);
    await expect(publishButton(page)).toHaveCount(0);

    await openPageEditor(page, qaPage.title);
    await page
      .getByRole('button', { name: tTrash('moreActions'), exact: true })
      .click();
    await expect(
      page.getByText(makeEnTranslator('contentEditor.ownerOnly')('pageNote')),
    ).toBeVisible();
    await expect(
      page.getByRole('menuitem', { name: DELETE_LABEL, exact: true }),
    ).toHaveCount(0);
    await page.keyboard.press(KEY.ESCAPE);

    await openPosts(page);
    await openDocumentFromList(page, post.title);
    await moveOpenDocumentToTrash(page, post.title);
    await openTrash(page);
    await restoreFromTrash(page, post.title);
    await openPosts(page);
    await expect(contentRow(page, post.title)).toBeVisible();
  } finally {
    await openOwnerDashboard(qaPostgresOwner());
    await runEveryStep([
      () => removeDocumentForGood(page, openPosts, post.title),
      () => removePageForGood(page, qaPage.title, EN),
    ]);
  }
});

test('a post at an address another post uses publishes once the address changes', async ({
  page,
  openOwnerDashboard,
}) => {
  test.slow();
  const first = buildQaPost();
  const second = { ...buildQaPost(), title: `${first.title} second` };
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await openPosts(page);
    await createPost(page, first);
    await publishDocument(page);
    const takenAddress = await readPostAddress(page);

    await openPosts(page);
    await createPost(page, second);
    await postAddressField(page).fill(takenAddress);
    await expectDraftSaved(page);
    await publishButton(page).click();

    const problems = page.getByRole('alertdialog', {
      name: tEditor('publish.problemsTitle', { count: 1 }),
    });
    await expect(problems).toContainText(DUPLICATE_ADDRESS_PROBLEM);
    await problems.getByRole('listitem').getByRole('button').click();
    await expect(postAddressField(page)).toBeFocused();
    await expect(page.getByText(DUPLICATE_ADDRESS_PROBLEM)).toBeVisible();

    await postAddressField(page).fill(`${takenAddress}-second`);
    await expectDraftSaved(page);
    await publishDocument(page);
    await expect(page.getByText(DUPLICATE_ADDRESS_PROBLEM)).toHaveCount(0);
  } finally {
    await runEveryStep([
      () => removeDocumentForGood(page, openPosts, second.title),
      () => removeDocumentForGood(page, openPosts, first.title),
    ]);
  }
});

test('a page the menu links to cannot be deleted until its link is gone', async ({
  page,
  openOwnerDashboard,
}) => {
  test.slow();
  const runId = Date.now();
  const qaPage = buildQaRulesPage(runId, 'linked');
  const menuLink = {
    title: `QA rules menu link ${runId}`,
    label: `QA rules ${runId}`,
  };
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await createLandingPage(page, qaPage);
    await publishDocument(page);
    await addMenuItemToPage(page, menuLink, qaPage.title);

    await openPages(page);
    await rowActionsButton(page, qaPage.title).click();
    await page
      .getByRole('menuitem', { name: DELETE_LABEL, exact: true })
      .click();
    await confirmDialog(
      page,
      tTrash('deleteTitle', { title: qaPage.title }),
      DELETE_LABEL,
    );
    const inUse = page.getByRole('alertdialog', {
      name: tEditor('inUse.title', { title: qaPage.title }),
    });
    await expect(inUse).toContainText(menuLink.title);
    await inUse
      .getByRole('button', { name: tEditor('inUse.close'), exact: true })
      .click();

    await removeMenuItem(page, menuLink.label);
    await removeDocumentForGood(page, openLinks, menuLink.title);
    await openPages(page);
    await moveRowToTrash(page, qaPage.title);
    await deleteForeverIfTrashed(page, qaPage.title);
    await expect(contentRow(page, qaPage.title)).toHaveCount(0);
  } finally {
    await runEveryStep([
      () => removeMenuItem(page, menuLink.label),
      () => removeDocumentForGood(page, openLinks, menuLink.title),
      () => removePageForGood(page, qaPage.title, EN),
    ]);
  }
});

test.fixme(
  'a moved published landing page leaves a read-only automatic redirect',
  { annotation: REDIRECT_ON_PUBLISH_PENDING },
  async ({ page, openOwnerDashboard }) => {
    test.slow();
    const qaPage = buildQaRulesPage(Date.now(), 'moved');
    const movedAddress = `${qaPage.address}-moved`;
    const oldPath = routes.landingPage(qaPage.address);
    await openOwnerDashboard(qaPostgresOwner());

    try {
      await createLandingPage(page, qaPage);
      await publishDocument(page);
      await fieldByLabel(page, tLandingFields(SLUG_LABEL)).fill(movedAddress);
      await expectDraftSaved(page);
      await publishDocument(page);

      await openMoreSection(page, tEditor('sections.redirects.name'));
      const redirect = contentRow(page, oldPath);
      await expect(redirect).toContainText(tList('automatic'));
      await expect(redirect).toContainText(tList('readOnly'));
      await openDocumentFromList(page, oldPath);
      await expect(
        page.getByText(tEditor('automaticRedirectNotice')),
      ).toBeVisible();
    } finally {
      await removePageForGood(page, qaPage.title, EN);
    }
  },
);
