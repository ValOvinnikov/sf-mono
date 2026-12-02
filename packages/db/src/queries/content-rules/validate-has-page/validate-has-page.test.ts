import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestContentReference } from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  mockRuleDocument,
  insertTestPublishedDocuments,
  MOCK_OTHER_TERM_ID,
  mockReference,
} from '@shinefold/db/testing/content-rules/fixtures';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateHasPage } from './validate-has-page';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const topic = mockRuleDocument('blog_topic');
const missingPageProblem = {
  path: [],
  code: CONTENT_LOOKUP_RULE.TERM_HAS_PAGE,
  params: {},
};

describe(validateHasPage, () => {
  function check(document = topic) {
    return validateHasPage(tenant().id, document);
  }

  it('reports a term with no page that shows it', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRuleDocument('page_topic', {
        topic: mockReference(MOCK_OTHER_TERM_ID),
      }),
    ]);

    expect(await check()).toEqual([missingPageProblem]);
  });

  it('passes a term with a page that shows it', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRuleDocument('page_topic', {
        topic: mockReference(topic._id),
      }),
    ]);

    expect(await check({ ...topic, _id: toDraftId(topic._id) })).toEqual([]);
  });

  it('counts a page whose draft shows the term', async () => {
    const page = mockRuleDocument('page_topic');
    await insertTestContentDocument(db(), tenant().id, {
      published: page,
      draft: { ...page, topic: mockReference(topic._id) },
    });
    await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT, {
      fromId: page._id,
      toId: topic._id,
    });

    expect(await check()).toEqual([]);
  });

  it('passes a document that is not a taxonomy term', async () => {
    expect(await check(mockRuleDocument('page_post'))).toEqual([]);
  });
});
