import { makeEnTranslator } from '@platform/testing/en-translator';
import { expect } from '@playwright/test';

import {
  contentRow,
  moveOpenDocumentToTrash,
  moveRowToTrash,
  publishDocument,
  PUBLISHED_STATUS,
} from './helpers/content-editor';
import {
  deleteForever,
  openTrash,
  removeDocumentForGood,
  restoreButton,
  restoreFromTrash,
} from './helpers/content-trash';
import { qaPostgresEditor, qaPostgresOwner } from './helpers/qa-env';
import { test } from './helpers/test';
import {
  createTopic,
  openTopics,
  topicDescriptionField,
  topicTitleField,
  type TQaTopic,
} from './helpers/topics';

const tTrash = makeEnTranslator('contentTrash');

const buildQaTopic = (): TQaTopic => {
  const runId = Date.now();
  return {
    title: `QA topic ${runId}`,
    description: `QA topic description ${runId}`,
  };
};

test('an owner saves, publishes, trashes, restores and deletes a topic for good', async ({
  page,
  openOwnerDashboard,
}) => {
  const topic = buildQaTopic();
  const { title, description } = topic;
  await openOwnerDashboard(qaPostgresOwner());

  try {
    await openTopics(page);
    await createTopic(page, topic);
    await page.reload();
    await expect(topicTitleField(page)).toHaveValue(title);
    await expect(topicDescriptionField(page)).toHaveValue(description);

    await publishDocument(page);
    await openTopics(page);
    await expect(contentRow(page, title)).toContainText(PUBLISHED_STATUS);

    await moveRowToTrash(page, title);
    await openTrash(page);
    await restoreFromTrash(page, title);
    await openTopics(page);
    await moveRowToTrash(page, title);
    await openTrash(page);
    await deleteForever(page, title);
    await expect(contentRow(page, title)).toHaveCount(0);
  } finally {
    await removeDocumentForGood(page, openTopics, title);
  }
});

test('an editor can restore from Trash but not delete for good', async ({
  page,
  openOwnerDashboard,
}) => {
  const topic = buildQaTopic();
  const { title } = topic;
  await openOwnerDashboard(qaPostgresEditor());

  try {
    await openTopics(page);
    await createTopic(page, topic);
    await moveOpenDocumentToTrash(page, title);
    await openTrash(page);

    await expect(restoreButton(page, title)).toBeVisible();
    await expect(page.getByText(tTrash('ownerOnlyNote'))).toBeVisible();
    await expect(
      page.getByText(tTrash('deleteForever'), { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: tTrash('emptyTrash') }),
    ).toHaveCount(0);
  } finally {
    await openOwnerDashboard(qaPostgresOwner());
    await removeDocumentForGood(page, openTopics, title);
  }
});
