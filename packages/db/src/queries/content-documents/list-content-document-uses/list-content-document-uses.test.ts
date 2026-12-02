import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/db/queries/content-documents/content-document-rows';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestReferrer,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_TEMPLATE_TYPE,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import {
  listContentDocumentUses,
  type TContentDocumentUses,
} from './list-content-document-uses';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const MODULE_ID = MOCK_REFERENCED_CONTENT_DOCUMENT_ID;
const UNUSED_ID = MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID;
const PAGE_ID = crypto.randomUUID();
const OTHER_PAGE_ID = crypto.randomUUID();
const TEMPLATE_ID = crypto.randomUUID();
const HOME_PAGE_ID = crypto.randomUUID();
const OTHER_HOME_PAGE_ID = crypto.randomUUID();
const TITLE_PATH_BY_TYPE = {
  [MOCK_CONTENT_DOCUMENT_TYPE]: MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  [MOCK_TEMPLATE_TYPE]: MOCK_CONTENT_DOCUMENT_TITLE_PATH,
};

const COPY_CASE_TITLE = 'lists it for %s copies as %j';

function sortedIds(ids: string[]) {
  return [...ids].sort();
}

async function usesOf(
  ids: string[],
  copy: TContentCopy = CONTENT_COPY.PUBLISHED,
  tenantId = tenant().id,
) {
  return listContentDocumentUses(tenantId, ids, copy, TITLE_PATH_BY_TYPE);
}

async function referrerIdsOf(
  id: string,
  copy: TContentCopy = CONTENT_COPY.PUBLISHED,
) {
  const uses = await usesOf([id], copy);

  return uses[id]?.referrers.map(({ id: referrerId }) => referrerId);
}

describe(listContentDocumentUses, () => {
  describe('for a module on two pages and in a template', () => {
    beforeEach(async () => {
      for (const id of [PAGE_ID, OTHER_PAGE_ID]) {
        await insertTestReferrer(db(), tenant().id, {
          id,
          publishedToIds: [MODULE_ID],
        });
      }
      await insertTestReferrer(db(), tenant().id, {
        id: TEMPLATE_ID,
        publishedToIds: [MODULE_ID],
        overrides: { _type: MOCK_TEMPLATE_TYPE },
      });
      for (const [id, language] of [
        [HOME_PAGE_ID, LOCALE_ISO_CODES.EN],
        [OTHER_HOME_PAGE_ID, LOCALE_ISO_CODES.NL],
      ] as const) {
        await insertTestReferrer(db(), tenant().id, {
          id,
          publishedToIds: [TEMPLATE_ID],
          overrides: { language },
        });
      }
    });

    it('lists both pages and the template as referrers', async () => {
      expect(await referrerIdsOf(MODULE_ID)).toEqual(
        sortedIds([PAGE_ID, OTHER_PAGE_ID, TEMPLATE_ID]),
      );
    });

    describe('its uses', () => {
      let uses: TMaybeUndefined<TContentDocumentUses>;

      beforeEach(async () => {
        ({ [MODULE_ID]: uses } = await usesOf([MODULE_ID]));
      });

      it('lists every page using the template, with the template named', () => {
        expect(
          uses?.templatePages.map(({ id, language, templateId }) => ({
            id,
            language,
            templateId,
          })),
        ).toEqual(
          expect.arrayContaining([
            {
              id: HOME_PAGE_ID,
              language: LOCALE_ISO_CODES.EN,
              templateId: TEMPLATE_ID,
            },
            {
              id: OTHER_HOME_PAGE_ID,
              language: LOCALE_ISO_CODES.NL,
              templateId: TEMPLATE_ID,
            },
          ]),
        );
        expect(uses?.templatePages).toHaveLength(2);
      });

      it('gives each referrer its type and preview title', () => {
        expect(
          uses?.referrers.find(({ id }) => id === TEMPLATE_ID),
        ).toMatchObject({
          type: MOCK_TEMPLATE_TYPE,
          title: expect.any(String),
        });
      });
    });

    it('answers several ids in one call', async () => {
      const uses = await usesOf([MODULE_ID, UNUSED_ID]);

      expect(uses[UNUSED_ID]).toEqual({ referrers: [], templatePages: [] });
      expect(uses[MODULE_ID]?.referrers).toHaveLength(3);
    });

    it('lists none of them for another tenant', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());

      expect(
        await usesOf([MODULE_ID], CONTENT_COPY.PUBLISHED, otherTenantId),
      ).toEqual({ [MODULE_ID]: { referrers: [], templatePages: [] } });
    });
  });

  describe('for a page that added the module only in its draft', () => {
    beforeEach(async () => {
      await insertTestReferrer(db(), tenant().id, {
        id: PAGE_ID,
        publishedToIds: [],
        draftToIds: [MODULE_ID],
      });
    });

    it.each([
      [CONTENT_COPY.PUBLISHED, []],
      [CONTENT_COPY.DRAFT, [PAGE_ID]],
    ])(COPY_CASE_TITLE, async (copy, expected) => {
      expect(await referrerIdsOf(MODULE_ID, copy)).toEqual(expected);
    });
  });

  describe('for a page that removed the module in its draft', () => {
    beforeEach(async () => {
      await insertTestReferrer(db(), tenant().id, {
        id: PAGE_ID,
        publishedToIds: [MODULE_ID],
        draftToIds: [],
      });
    });

    it.each([
      [CONTENT_COPY.PUBLISHED, [PAGE_ID]],
      [CONTENT_COPY.DRAFT, []],
    ])(COPY_CASE_TITLE, async (copy, expected) => {
      expect(await referrerIdsOf(MODULE_ID, copy)).toEqual(expected);
    });
  });

  it('leaves out a page in the trash', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: PAGE_ID,
      publishedToIds: [MODULE_ID],
      deletedAt: MOCK_DELETED_AT,
    });

    expect(await referrerIdsOf(MODULE_ID)).toEqual([]);
  });

  it('leaves out the translation group and the document itself', async () => {
    await insertTestReferrer(db(), tenant().id, {
      id: PAGE_ID,
      publishedToIds: [PAGE_ID],
    });
    await insertTestReferrer(db(), tenant().id, {
      id: OTHER_PAGE_ID,
      publishedToIds: [PAGE_ID],
      overrides: { _type: TRANSLATION_METADATA_TYPE },
    });

    expect(await referrerIdsOf(PAGE_ID)).toEqual([]);
  });
});
