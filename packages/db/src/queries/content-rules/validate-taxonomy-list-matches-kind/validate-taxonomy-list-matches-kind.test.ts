import {
  CONTENT_LOOKUP_RULE,
  TAXONOMY_KIND,
} from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model/format';
import type { TContentDocument } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  mockPage,
  mockReference,
  mockRuleDocument,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { validateTaxonomyListMatchesKind } from './validate-taxonomy-list-matches-kind';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const MODULE_KEY = 'taxonomy-list';

const topicList = mockRuleDocument('module_taxonomyList', {
  taxonomy: TAXONOMY_KIND.TOPICS,
});
const tagList = mockRuleDocument('module_taxonomyList', {
  taxonomy: TAXONOMY_KIND.TAGS,
});

function listedOn(type: string, listId: string): TContentDocument {
  return mockPage(type, { taxonomyList: mockReference(listId) });
}

function templateWith(listId: string, key?: string): TContentDocument {
  return mockRuleDocument('template_topicIndex', {
    modules: [
      { _type: 'module_cta', _ref: tagList._id, _key: MODULE_KEY },
      { _type: 'module_taxonomyList', _ref: listId, _key: key },
    ],
  });
}

function mismatchAt(path: TContentPath) {
  return {
    path,
    code: CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND,
    params: { kind: TAXONOMY_KIND.TOPICS, listKind: TAXONOMY_KIND.TAGS },
  };
}

describe(validateTaxonomyListMatchesKind, () => {
  function check(document: TContentDocument) {
    return validateTaxonomyListMatchesKind(tenant().id, document);
  }

  beforeEach(async () => {
    await insertTestPublishedDocuments(tenant().id, [topicList, tagList]);
  });

  it('reports a page listing the other kind', async () => {
    expect(await check(listedOn('page_topicIndex', tagList._id))).toEqual([
      mismatchAt(['taxonomyList']),
    ]);
  });

  it.each([
    ['its key', MODULE_KEY, { _key: MODULE_KEY }],
    ['its index without a key', undefined, 1],
  ])(
    'reports a template module of the other kind by %s',
    async (_case, key, segment) => {
      expect(await check(templateWith(tagList._id, key))).toEqual([
        mismatchAt(['modules', segment]),
      ]);
    },
  );

  it.each([
    ['a page listing its kind', listedOn('page_topicIndex', topicList._id)],
    ['a template listing its kind', templateWith(topicList._id)],
    ['a page with no list', mockPage('page_topicIndex')],
    ['a page that is not an index', listedOn('page_landing', tagList._id)],
  ])('passes %s', async (_case, document) => {
    expect(await check(document)).toEqual([]);
  });

  it('reads the draft of a list where one exists', async () => {
    const list = mockRuleDocument('module_taxonomyList', {
      taxonomy: TAXONOMY_KIND.TOPICS,
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: list,
      draft: { ...list, taxonomy: TAXONOMY_KIND.TAGS },
    });

    expect(await check(listedOn('page_topicIndex', list._id))).toEqual([
      mismatchAt(['taxonomyList']),
    ]);
  });

  it("ignores another tenant's list", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const list = mockRuleDocument('module_taxonomyList', {
      taxonomy: TAXONOMY_KIND.TAGS,
    });
    await insertTestPublishedDocuments(otherTenantId, [list]);

    expect(await check(listedOn('page_topicIndex', list._id))).toEqual([]);
  });
});
