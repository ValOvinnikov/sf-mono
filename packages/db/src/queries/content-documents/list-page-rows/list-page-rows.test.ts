import { LOCALE_ISO_CODES, POST_PAGE_TYPE } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listPageRows } from './list-page-rows';

vi.mock('@shinefold/db/client');

const pagesFaker = createMockFaker(84671);

const LANDING_PAGE_TYPE = 'page_landing';
const MOCK_DRAFT_TITLE = pagesFaker.lorem.sentence();
const MOCK_DRAFT_SLUG = pagesFaker.lorem.slug();
const MOCK_PUBLISHED_SLUG = pagesFaker.lorem.slug();
const MOCK_DRAFT_PARENT_ID = pagesFaker.string.uuid();
const MOCK_PUBLISHED_PARENT_ID = pagesFaker.string.uuid();
const MOCK_ORDER_RANK = pagesFaker.string.alphanumeric(8);
const MOCK_TEMPLATE_ID = pagesFaker.string.uuid();
const MOCK_TOPIC_ID = pagesFaker.string.uuid();
const MOCK_TAG_ID = pagesFaker.string.uuid();

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

function buildLandingPage(
  slug: string,
  parentId: string,
  overrides: Record<string, unknown> = {},
) {
  return buildTestContentDocument({
    _type: LANDING_PAGE_TYPE,
    slug: { current: slug },
    parent: { _ref: parentId },
    template: { _ref: MOCK_TEMPLATE_ID },
    ...overrides,
  });
}

describe(listPageRows, () => {
  it('lists a page with its draft’s address, parent and order, without its body', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildLandingPage(MOCK_DRAFT_SLUG, MOCK_DRAFT_PARENT_ID, {
        title: MOCK_DRAFT_TITLE,
        orderRank: MOCK_ORDER_RANK,
        modules: [{ _key: MOCK_ORDER_RANK, _ref: MOCK_TEMPLATE_ID }],
        seo: { title: MOCK_DRAFT_TITLE },
        sectionNavigation: true,
      }),
      published: buildLandingPage(
        MOCK_PUBLISHED_SLUG,
        MOCK_PUBLISHED_PARENT_ID,
        { sectionNavigation: false },
      ),
    });

    const rows = await listPageRows(tenant().id);

    expect(rows).toEqual([
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: LANDING_PAGE_TYPE,
        language: LOCALE_ISO_CODES.EN,
        title: MOCK_DRAFT_TITLE,
        hasDraft: true,
        hasPublished: true,
        updatedAt: expect.any(Date),
        translationGroupId: undefined,
        revision: 1,
        parentId: MOCK_DRAFT_PARENT_ID,
        slug: MOCK_DRAFT_SLUG,
        orderRank: MOCK_ORDER_RANK,
        templateId: MOCK_TEMPLATE_ID,
        taxonomyId: undefined,
        hasSectionNavigation: true,
      },
    ]);
  });

  it('reports a published-only page’s parent, address and missing order rank', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildLandingPage(
        MOCK_PUBLISHED_SLUG,
        MOCK_PUBLISHED_PARENT_ID,
      ),
    });

    const [row] = await listPageRows(tenant().id);

    expect(row).toMatchObject({
      parentId: MOCK_PUBLISHED_PARENT_ID,
      slug: MOCK_PUBLISHED_SLUG,
      orderRank: undefined,
      hasDraft: false,
    });
  });

  it('follows the draft when it turns Section navigation off', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildLandingPage(MOCK_DRAFT_SLUG, MOCK_DRAFT_PARENT_ID, {
        sectionNavigation: false,
      }),
      published: buildLandingPage(
        MOCK_PUBLISHED_SLUG,
        MOCK_PUBLISHED_PARENT_ID,
        { sectionNavigation: true },
      ),
    });

    const [row] = await listPageRows(tenant().id);

    expect(row?.hasSectionNavigation).toBe(false);
  });

  it.each([
    ['page_topic', { topic: { _ref: MOCK_TOPIC_ID } }, MOCK_TOPIC_ID],
    ['page_tag', { tag: { _ref: MOCK_TAG_ID } }, MOCK_TAG_ID],
  ])(
    'returns the taxonomy a %s refers to',
    async (type, reference, expected) => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument({ _type: type, ...reference }),
      });

      const [row] = await listPageRows(tenant().id);

      expect(row?.taxonomyId).toBe(expected);
    },
  );

  it('leaves out posts and documents that are not pages', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({ _type: POST_PAGE_TYPE }),
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
        _type: 'redirect',
      }),
    });

    const rows = await listPageRows(tenant().id);

    expect(rows).toEqual([]);
  });

  it('leaves out a page in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildLandingPage(
        MOCK_PUBLISHED_SLUG,
        MOCK_PUBLISHED_PARENT_ID,
      ),
      deletedAt: MOCK_DELETED_AT,
    });

    const rows = await listPageRows(tenant().id);

    expect(rows).toEqual([]);
  });

  it('never lists another tenant’s pages', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, {
      published: buildLandingPage(
        MOCK_PUBLISHED_SLUG,
        MOCK_PUBLISHED_PARENT_ID,
      ),
    });

    const rows = await listPageRows(tenant().id);

    expect(rows).toEqual([]);
  });
});
