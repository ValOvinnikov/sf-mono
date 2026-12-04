import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { MEDIA_LIST_SEARCH_PARAM } from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect, type Locator, type Page } from '@playwright/test';
import { HTTP_METHOD } from '@shinefold/config/constants';

import {
  confirmDialog,
  DELETE_LABEL,
  expectSaveStatus,
  expectToast,
} from './content-editor';
import { deleteForeverIfTrashed } from './content-trash';
import { openSidebarPage } from './test';
import { startsWith } from './text-match';

const tEditor = makeEnTranslator('contentEditor');
const tMedia = makeEnTranslator('contentEditor.media');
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
    name: DELETE_LABEL,
    exact: true,
  });

const mediaTile = (page: Page, filename: string) =>
  page.getByRole('main').getByRole('link', { name: filename, exact: true });

const searchBox = (scope: Page | Locator) =>
  scope.getByRole('searchbox', { name: tMedia('searchLabel') });

const searchMedia = async (page: Page, filename: string) => {
  await searchBox(page.getByRole('main')).fill(filename);
  await expect
    .poll(() =>
      new URL(page.url()).searchParams.get(MEDIA_LIST_SEARCH_PARAM.SEARCH),
    )
    .toBe(filename);
};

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
  await searchMedia(page, filename);
  await mediaTile(page, filename).click();
  await expect(imageDetails(page)).toContainText(filename);
};

export const expectImageChangesSaved = (page: Page) =>
  expectSaveStatus(page, CHANGES_SAVED);

export const leaveAltTextField = async (page: Page, field: Locator) => {
  const saveResponse = page.waitForResponse(
    (response) => response.request().method() === HTTP_METHOD.POST,
  );
  await field.blur();
  await saveResponse;
  await expectImageChangesSaved(page);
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
  await searchBox(picker).fill(filename);
  await expect(picker.getByRole('radio')).toHaveCount(1);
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
  await confirmDialog(page, tMedia('deleteTitle', { filename }), DELETE_LABEL);
  await expectToast(page, tEditor('trash.moved'));
};

export const removeImageForGood = async (page: Page, filename: string) => {
  await openMedia(page);
  await searchMedia(page, filename);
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
