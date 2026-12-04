import { KEY } from '@platform/constants/keyboard';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect } from '@playwright/test';

import { expectDraftSaved, publishDocument } from './helpers/content-editor';
import {
  deleteForever,
  openTrash,
  removeDocumentForGood,
} from './helpers/content-trash';
import {
  altTextField,
  chooseImageInPicker,
  deleteImageButton,
  expectImageChangesSaved,
  expectMediaTile,
  imageDetails,
  NOT_AN_IMAGE_FIXTURE,
  openImage,
  openMedia,
  moveOpenImageToTrash,
  QA_IMAGE_FIXTURE,
  removeImageForGood,
  removeImageFromField,
  uploadFixture,
} from './helpers/media';
import { createPerson, openPeople, PERSON_IMAGE_LABEL } from './helpers/people';
import { qaPostgresOwner } from './helpers/qa-env';
import { test } from './helpers/test';

const tMedia = makeEnTranslator('contentEditor.media');
const ALT_TEXT_LABEL = makeEnTranslator('contentEditor.altText')('label');
const FIELD_ALT_TEXT_LABEL = makeEnTranslator(
  'contentModel.localizedImageWithAlt.fields',
)('alt.label');

test('an owner uploads an image, uses it on a person and deletes it once unused', async ({
  page,
  openOwnerDashboard,
}) => {
  test.slow();
  const runId = Date.now();
  const filename = `qa-media-${runId}.png`;
  const altText = `QA alt text ${runId}`;
  const personName = `QA person ${runId}`;
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await openMedia(page);
    await uploadFixture(page, QA_IMAGE_FIXTURE, filename);
    await expectMediaTile(page, filename);

    await openImage(page, filename);
    await imageDetails(page).getByRole('slider').press(KEY.ARROW_RIGHT);
    await expectImageChangesSaved(page);
    const mediaAltText = altTextField(imageDetails(page), ALT_TEXT_LABEL);
    await mediaAltText.fill(altText);
    await mediaAltText.blur();
    await expect(async () => {
      await page.reload();
      await expect(
        altTextField(imageDetails(page), ALT_TEXT_LABEL),
      ).toHaveValue(altText);
    }).toPass();

    await openPeople(page);
    await createPerson(page, personName);
    await chooseImageInPicker(page, PERSON_IMAGE_LABEL, filename);
    await expect(altTextField(page, FIELD_ALT_TEXT_LABEL)).toHaveValue(altText);
    await expectDraftSaved(page);
    await publishDocument(page);

    await openImage(page, filename);
    const usedOnPerson = imageDetails(page).getByRole('link', {
      name: personName,
      exact: true,
    });
    await expect(usedOnPerson).toBeVisible();
    await expect(deleteImageButton(page)).toBeDisabled();
    await expect(deleteImageButton(page)).toHaveAccessibleDescription(
      tMedia('inUse', { count: 1 }),
    );

    await usedOnPerson.click();
    await removeImageFromField(page, PERSON_IMAGE_LABEL);
    await expectDraftSaved(page);
    await publishDocument(page);

    await openImage(page, filename);
    await expect(imageDetails(page)).toContainText(tMedia('notUsedYet'));
    await moveOpenImageToTrash(page, filename);
    await openTrash(page);
    await deleteForever(page, filename);
  } finally {
    await removeDocumentForGood(page, openPeople, personName);
    await removeImageForGood(page, filename);
  }
});

test('a text file renamed to .png is refused with the type message', async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaPostgresOwner());
  await openMedia(page);

  await uploadFixture(page, NOT_AN_IMAGE_FIXTURE);

  const refusedTile = page
    .getByRole('listitem')
    .filter({ hasText: NOT_AN_IMAGE_FIXTURE });
  await expect(refusedTile).toContainText(
    makeEnTranslator('uploadErrors')('mediaTypeUnsupported'),
  );
  await refusedTile
    .getByRole('button', { name: tMedia('dismiss'), exact: true })
    .click();
  await expect(refusedTile).toHaveCount(0);
});
