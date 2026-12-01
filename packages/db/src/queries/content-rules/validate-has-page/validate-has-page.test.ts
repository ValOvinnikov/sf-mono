import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestContentReference } from '@shinefold/db/testing/content-documents/reference-fixtures';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_OTHER_TERM_ID,
  toTestReference,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateHasPage } from './validate-has-page';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentRuleTestDb();

const topic = buildTestRuleDocument('blog_topic');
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
      buildTestRuleDocument('page_topic', {
        topic: toTestReference(MOCK_OTHER_TERM_ID),
      }),
    ]);

    expect(await check()).toEqual([missingPageProblem]);
  });

  it('passes a term with a page that shows it', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      buildTestRuleDocument('page_topic', {
        topic: toTestReference(topic._id),
      }),
    ]);

    expect(await check({ ...topic, _id: toDraftId(topic._id) })).toEqual([]);
  });

  it('counts a page whose draft shows the term', async () => {
    const page = buildTestRuleDocument('page_topic');
    await insertTestContentDocument(db(), tenant().id, {
      published: page,
      draft: { ...page, topic: toTestReference(topic._id) },
    });
    await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT, {
      fromId: page._id,
      toId: topic._id,
    });

    expect(await check()).toEqual([]);
  });

  it('passes a document that is not a taxonomy term', async () => {
    expect(await check(buildTestRuleDocument('page_post'))).toEqual([]);
  });
});
