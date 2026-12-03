import { expect } from '@playwright/test';

import {
  contentRow,
  createTopic,
  moveOpenDocumentToTrash,
  moveRowToTrash,
  openTopics,
  publishDocument,
  topicDescriptionField,
  topicTitleField,
  type TQaTopic,
} from './helpers/content-editor';
import {
  deleteForever,
  openTrash,
  removeTopicForGood,
  restoreButton,
  restoreFromTrash,
} from './helpers/content-trash';
import { messages } from './helpers/messages';
import { qaPostgresEditor, qaPostgresOwner } from './helpers/qa-env';
import { test } from './helpers/test';

const { contentEditor: CONTENT_EDITOR, contentTrash: CONTENT_TRASH } = messages;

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
    await expect(contentRow(page, title)).toContainText(
      CONTENT_EDITOR.status.PUBLISHED,
    );

    await moveRowToTrash(page, title);
    await openTrash(page);
    await restoreFromTrash(page, title);
    await openTopics(page);
    await moveRowToTrash(page, title);
    await openTrash(page);
    await deleteForever(page, title);
    await expect(contentRow(page, title)).toHaveCount(0);
  } finally {
    await removeTopicForGood(page, title);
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
    await expect(page.getByText(CONTENT_TRASH.ownerOnlyNote)).toBeVisible();
    await expect(
      page.getByText(CONTENT_TRASH.deleteForever, { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: CONTENT_TRASH.emptyTrash }),
    ).toHaveCount(0);
  } finally {
    await openOwnerDashboard(qaPostgresOwner());
    await removeTopicForGood(page, title);
  }
});
