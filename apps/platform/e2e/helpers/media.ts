import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';

import { confirmDialog, expectToast } from './content-editor';
import { deleteForeverIfTrashed } from './content-trash';
import { openSidebarPage } from './test';
import { startsWith } from './text-match';

const tEditor = makeEnTranslator('contentEditor');
const tMedia = makeEnTranslator('contentEditor.media');
const tTrash = makeEnTranslator('contentEditor.trash');
const tImageField = makeEnTranslator('contentEditor.imageField');
const tPicker = makeEnTranslator('contentEditor.mediaPicker');
const MEDIA_LABEL = makeEnTranslator('navSections')('contentSections.media');
const CHANGES_SAVED = tEditor('saveStatus.savedChanges', { time: '' }).trim();
const MEDIA_FIXTURES = join(import.meta.dirname, '../fixtures/media');

export const QA_IMAGE_FIXTURE = 'qa-image.png';
export const NOT_AN_IMAGE_FIXTURE = 'not-an-image.png';

export const imageDetails = (page: Page) =>
  page.getByRole('complementary', { name: tMedia('detailsLabel') });

export const altTextField = (scope: Page | Locator, label: string) =>
  scope.getByRole('textbox', { name: startsWith(label) });

export const deleteImageButton = (page: Page) =>
  imageDetails(page).getByRole('button', {
    name: tTrash('deleteButton'),
    exact: true,
  });

const mediaTile = (page: Page, filename: string) =>
  page.getByRole('main').getByRole('link', { name: filename, exact: true });

const searchMedia = (scope: Page | Locator, filename: string) =>
  scope.getByRole('searchbox', { name: tMedia('searchLabel') }).fill(filename);

export const openMedia = async (page: Page) => {
  await openSidebarPage(page, MEDIA_LABEL);
  await expect(
    page.getByRole('heading', { level: 1, name: tMedia('title') }),
  ).toBeVisible();
};

export const uploadFixture = async (
  page: Page,
  fixture: string,
  filename = fixture,
) => {
  const fileChooser = page.waitForEvent('filechooser');
  await page
    .getByRole('button', { name: tMedia('upload'), exact: true })
    .click();
  await (
    await fileChooser
  ).setFiles({
    name: filename,
    mimeType: IMAGE_CONTENT_TYPE.PNG,
    buffer: await readFile(join(MEDIA_FIXTURES, fixture)),
  });
};

export const expectMediaTile = async (page: Page, filename: string) => {
  await expect(mediaTile(page, filename)).toBeVisible();
};

export const openImage = async (page: Page, filename: string) => {
  await openMedia(page);
  await searchMedia(page.getByRole('main'), filename);
  await mediaTile(page, filename).click();
  await expect(imageDetails(page)).toContainText(filename);
};

export const expectImageChangesSaved = async (page: Page) => {
  await expect(page.getByTestId(CONTENT_SAVE_STATUS_TEST_ID)).toHaveText(
    startsWith(CHANGES_SAVED),
  );
};

export const chooseImageInPicker = async (
  page: Page,
  fieldLabel: string,
  filename: string,
) => {
  await page
    .getByRole('button', {
      name: tImageField('chooseNamed', { field: fieldLabel }),
    })
    .click();
  const picker = page.getByRole('dialog', { name: tPicker('title') });
  await searchMedia(picker, filename);
  await picker.getByRole('radio', { name: filename, exact: true }).click();
  await picker
    .getByRole('button', { name: tPicker('choose'), exact: true })
    .click();
  await expect(picker).toBeHidden();
};

export const removeImageFromField = (page: Page, fieldLabel: string) =>
  page
    .getByRole('button', {
      name: tImageField('removeNamed', { field: fieldLabel }),
    })
    .click();

export const moveOpenImageToTrash = async (page: Page, filename: string) => {
  await deleteImageButton(page).click();
  await confirmDialog(
    page,
    tMedia('deleteTitle', { filename }),
    tTrash('deleteButton'),
  );
  await expectToast(page, tTrash('moved'));
};

export const removeImageForGood = async (page: Page, filename: string) => {
  await openMedia(page);
  await searchMedia(page.getByRole('main'), filename);
  await expect(
    mediaTile(page, filename).or(
      page.getByText(tMedia('noMatches', { search: filename })),
    ),
  ).toBeVisible();
  if (await mediaTile(page, filename).count()) {
    await mediaTile(page, filename).click();
    await moveOpenImageToTrash(page, filename);
  }
  await deleteForeverIfTrashed(page, filename);
};
