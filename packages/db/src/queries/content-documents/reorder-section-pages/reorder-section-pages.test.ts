import type { TMaybeNull } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { sectionPageOrderRank } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_DELETED_AT,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestContentVersion,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { reorderSectionPages } from './reorder-section-pages';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

const faker = createMockFaker(84701);
const MOCK_PARENT_ID = faker.string.uuid();
const MOCK_OTHER_PARENT_ID = faker.string.uuid();
const MOCK_PAGE_IDS = Array.from({ length: 4 }, () => faker.string.uuid());
const [FIRST_ID, SECOND_ID, THIRD_ID, FOURTH_ID] = MOCK_PAGE_IDS as [
  string,
  string,
  string,
  string,
];
const MOVED_TO_TOP = [THIRD_ID, FIRST_ID, SECOND_ID, FOURTH_ID];
const MOCK_STRAY_ID = faker.string.uuid();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

function buildSectionPage(
  id: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({
    _id: id,
    _type: 'page_landing',
    parent: { _type: 'reference', _ref: MOCK_PARENT_ID },
    ...overrides,
  });
}

async function insertRankedSiblings(
  copies: (
    page: TContentDocument,
  ) => Parameters<typeof insertTestContentDocument>[2] = (page) => ({
    published: page,
  }),
): Promise<TContentDocument[]> {
  const pages = MOCK_PAGE_IDS.map((id, position) =>
    buildSectionPage(id, { orderRank: sectionPageOrderRank(position) }),
  );
  for (const page of pages) {
    await insertTestContentDocument(db(), tenant().id, copies(page));
  }

  return pages;
}

function readRows() {
  return readTestContentDocuments(db(), tenant().id);
}

function idsByRank(copies: TMaybeNull<TContentDocument>[]): string[] {
  return copies
    .flatMap((copy) => (copy ? [copy] : []))
    .sort((a, b) => (String(a.orderRank) < String(b.orderRank) ? -1 : 1))
    .map(({ _id }) => _id);
}

function reorder(
  pageIds: string[],
  parentId: TMaybeNull<string> = MOCK_PARENT_ID,
) {
  return reorderSectionPages({
    tenantId: tenant().id,
    parentId,
    language: LOCALE_ISO_CODES.EN,
    pageIds,
  });
}

describe(reorderSectionPages, () => {
  describe('with four ranked published siblings', () => {
    let pages: TContentDocument[];
    let rowsBefore: Awaited<ReturnType<typeof readRows>>;
    let versionBefore: number;

    beforeEach(async () => {
      pages = await insertRankedSiblings();
      rowsBefore = await readRows();
      versionBefore = await readTestContentVersion(db(), tenant().id);
    });

    describe('when the third page moves to the top', () => {
      let moved: Awaited<ReturnType<typeof reorder>>;
      let rows: Awaited<ReturnType<typeof readRows>>;

      beforeEach(async () => {
        moved = await reorder(MOVED_TO_TOP);
        rows = await readRows();
      });

      it('sorts the published pages by rank in the new order', () => {
        expect(idsByRank(rows.map(({ published }) => published))).toEqual(
          MOVED_TO_TOP,
        );
      });

      it('returns each moved published page before and after, leaving the unmoved one out', () => {
        expect(moved?.map(({ before }) => before._id).sort()).toEqual(
          [FIRST_ID, SECOND_ID, THIRD_ID].sort(),
        );
        expect(
          moved?.find(({ before }) => before._id === THIRD_ID)?.before,
        ).toEqual(pages[2]);
      });

      it('changes no other field and raises the revision of each moved page only', () => {
        for (const row of rows) {
          const original = pages.find(({ _id }) => _id === row.id);
          const previous = rowsBefore.find(({ id }) => id === row.id);
          expect({ ...row.published, orderRank: undefined }).toEqual({
            ...original,
            orderRank: undefined,
          });
          expect(row.revision).toBe(
            (previous?.revision ?? 0) + (row.id === FOURTH_ID ? 0 : 1),
          );
        }
      });

      it('raises the content version once', async () => {
        expect(await readTestContentVersion(db(), tenant().id)).toBe(
          versionBefore + 1,
        );
      });
    });

    it('refuses and changes nothing when a sibling is missing from the list', async () => {
      const moved = await reorder([THIRD_ID, FIRST_ID, SECOND_ID]);

      expect(moved).toBeUndefined();
      expect(await readRows()).toEqual(rowsBefore);
      expect(await readTestContentVersion(db(), tenant().id)).toBe(
        versionBefore,
      );
    });

    it('refuses and changes nothing when the list names a page that is not a sibling', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildSectionPage(MOCK_STRAY_ID, {
          parent: { _type: 'reference', _ref: FIRST_ID },
        }),
      });
      const withStray = await readRows();

      const moved = await reorder([...MOVED_TO_TOP, MOCK_STRAY_ID]);

      expect(moved).toBeUndefined();
      expect(await readRows()).toEqual(withStray);
    });

    it('refuses when a listed sibling has been moved to the trash', async () => {
      await db()
        .update(schema.contentDocuments)
        .set({ deletedAt: MOCK_DELETED_AT })
        .where(eq(schema.contentDocuments.id, FOURTH_ID));

      expect(await reorder(MOVED_TO_TOP)).toBeUndefined();
    });
  });

  it('writes the new rank into a draft so a later publish keeps the order', async () => {
    await insertRankedSiblings((page) => ({
      draft: { ...page, title: faker.lorem.sentence() },
      published: page,
    }));

    await reorder(MOVED_TO_TOP);

    const rows = await readRows();
    expect(idsByRank(rows.map(({ draft }) => draft))).toEqual(MOVED_TO_TOP);
  });

  describe('with four ranked draft-only siblings', () => {
    beforeEach(async () => {
      await insertRankedSiblings((page) => ({ draft: page }));
    });

    it('ranks a draft moved in from another parent, not its published copy', async () => {
      const publishedElsewhere = buildSectionPage(MOCK_STRAY_ID, {
        parent: { _type: 'reference', _ref: MOCK_OTHER_PARENT_ID },
      });
      await insertTestContentDocument(db(), tenant().id, {
        draft: buildSectionPage(MOCK_STRAY_ID),
        published: publishedElsewhere,
      });
      const version = await readTestContentVersion(db(), tenant().id);
      const order = [MOCK_STRAY_ID, ...MOCK_PAGE_IDS];

      const moved = await reorder(order);

      const rows = await readRows();
      const stray = rows.find(({ id }) => id === MOCK_STRAY_ID);
      expect(idsByRank(rows.map(({ draft }) => draft))).toEqual(order);
      expect(stray?.published).toEqual(publishedElsewhere);
      expect(moved).toEqual([]);
      expect(await readTestContentVersion(db(), tenant().id)).toBe(version);
    });

    it('leaves the content version when only drafts moved', async () => {
      const version = await readTestContentVersion(db(), tenant().id);

      const moved = await reorder(MOVED_TO_TOP);

      expect(await readTestContentVersion(db(), tenant().id)).toBe(version);
      expect(moved).toEqual([]);
    });
  });

  it('ranks pages that had no rank in the order given', async () => {
    for (const id of MOCK_PAGE_IDS) {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildSectionPage(id),
      });
    }

    await reorder(MOVED_TO_TOP);

    const rows = await readRows();
    expect(idsByRank(rows.map(({ published }) => published))).toEqual(
      MOVED_TO_TOP,
    );
  });

  it('reorders top-level pages, leaving pages of another language alone', async () => {
    const [topFirst, topSecond] = MOCK_PAGE_IDS.map((id) =>
      buildSectionPage(id, { parent: undefined }),
    );
    const otherLanguage = buildSectionPage(MOCK_STRAY_ID, {
      parent: undefined,
      language: LOCALE_ISO_CODES.DE,
    });
    for (const published of [topFirst, topSecond, otherLanguage]) {
      await insertTestContentDocument(db(), tenant().id, { published });
    }

    await reorder([SECOND_ID, FIRST_ID], null);

    const rows = await readRows();
    const stray = rows.find(({ id }) => id === MOCK_STRAY_ID);
    expect(stray?.published).toEqual(otherLanguage);
    expect(
      idsByRank(
        rows
          .filter(({ id }) => id !== MOCK_STRAY_ID)
          .map(({ published }) => published),
      ),
    ).toEqual([SECOND_ID, FIRST_ID]);
  });
});
