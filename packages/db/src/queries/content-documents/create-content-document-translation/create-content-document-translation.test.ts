import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import type { TUser } from '@shinefold/db/schema';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  HOME_PAGE_TYPE,
  LANDING_PAGE_TYPE,
  MOCK_DELETED_AT,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTranslatedPage,
  insertTestTranslationGroup,
  mockTranslation,
  readTestGroupReferenceIds,
  readTestTranslationGroups,
  type TMockTranslation,
} from '@shinefold/db/testing/content-documents/translation-fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { eq } from 'drizzle-orm';

import { createContentDocumentTranslation } from './create-content-document-translation';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();
let saver: TUser;

const MOCK_EN = mockTranslation(LOCALE_ISO_CODES.EN);
const MOCK_NL = mockTranslation(LOCALE_ISO_CODES.NL);
const MOCK_FR = mockTranslation(LOCALE_ISO_CODES.FR);

beforeEach(async () => {
  saver = await insertTestUser(
    db(),
    userPersonalColumns({ name: MOCK_USER_NAME }),
  );
});

afterEach(async () => {
  await db().delete(schema.users);
});

function mockNewTranslation(
  { id, language }: TMockTranslation,
  type: string = LANDING_PAGE_TYPE,
) {
  return { ...buildTestContentDocument({ _id: id, _type: type }), language };
}

function createTranslation(
  translation: TMockTranslation,
  {
    type = LANDING_PAGE_TYPE,
    document = mockNewTranslation(translation, type),
  } = {},
) {
  return createContentDocumentTranslation(
    tenant().id,
    MOCK_EN.id,
    document,
    saver.id,
  );
}

async function readContentVersion(tenantId: string = tenant().id) {
  const [row] = await db()
    .select({ contentVersion: schema.tenants.contentVersion })
    .from(schema.tenants)
    .where(eq(schema.tenants.id, tenantId));

  return row?.contentVersion;
}

async function readStored(id: string) {
  const documents = await readTestContentDocuments(db(), tenant().id);

  return documents.find((document) => document.id === id);
}

function groupLanguages(group: { published: unknown }) {
  const { translations } = group.published as {
    translations: { language: string; value: { _ref: string } }[];
  };

  return translations.map(({ language, value }) => [language, value._ref]);
}

describe(createContentDocumentTranslation, () => {
  describe('given an English landing page', () => {
    let source: TContentDocument;

    beforeEach(async () => {
      source = await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_EN,
        LANDING_PAGE_TYPE,
      );
    });

    it('creates the new version as a draft and a group linking both pages', async () => {
      const versionBefore = await readContentVersion();
      const translation = mockNewTranslation(MOCK_NL);

      const result = await createTranslation(MOCK_NL, {
        document: translation,
      });

      expect(result).toEqual({ ok: true, data: { revision: 1 } });
      expect(await readStored(MOCK_NL.id)).toMatchObject({
        draft: translation,
        published: null,
        language: MOCK_NL.language,
        updatedBy: saver.id,
      });
      expect((await readStored(MOCK_EN.id))?.published).toEqual(source);
      const [group] = await readTestTranslationGroups(db(), tenant().id);
      expect(group?.draft).toBeNull();
      expect(group?.published).toMatchObject({
        schemaTypes: [LANDING_PAGE_TYPE],
      });
      expect(group && groupLanguages(group)).toEqual([
        [MOCK_EN.language, MOCK_EN.id],
        [MOCK_NL.language, MOCK_NL.id],
      ]);
      expect(
        group && (await readTestGroupReferenceIds(db(), tenant().id, group.id)),
      ).toEqual([MOCK_EN.id, MOCK_NL.id].sort());
      expect(await readContentVersion()).toBe((versionBefore ?? 0) + 1);
    });

    describe('when another tenant has the same page in a group', () => {
      let otherTenantId: string;

      beforeEach(async () => {
        ({ id: otherTenantId } = await insertTestTenant(db()));
        await insertTestTranslatedPage(
          db(),
          otherTenantId,
          MOCK_EN,
          LANDING_PAGE_TYPE,
        );
        await insertTestTranslationGroup(
          db(),
          otherTenantId,
          [MOCK_EN, MOCK_NL],
          LANDING_PAGE_TYPE,
        );
      });

      it("creates a group here and leaves the other tenant's group unchanged", async () => {
        const otherGroups = await readTestTranslationGroups(
          db(),
          otherTenantId,
        );

        const result = await createTranslation(MOCK_FR);

        expect(result).toEqual({ ok: true, data: { revision: 1 } });
        const [group] = await readTestTranslationGroups(db(), tenant().id);
        expect(group && groupLanguages(group)).toEqual([
          [MOCK_EN.language, MOCK_EN.id],
          [MOCK_FR.language, MOCK_FR.id],
        ]);
        expect(await readTestTranslationGroups(db(), otherTenantId)).toEqual(
          otherGroups,
        );
      });
    });

    describe('in a group with Dutch', () => {
      let group: TContentDocument;

      beforeEach(async () => {
        group = await insertTestTranslationGroup(
          db(),
          tenant().id,
          [MOCK_EN, MOCK_NL],
          LANDING_PAGE_TYPE,
        );
      });

      it('replaces the entry of a version deleted for good, keeping one entry per language', async () => {
        const recreated = mockTranslation(LOCALE_ISO_CODES.NL);

        await createTranslation(recreated);

        const [stored] = await readTestTranslationGroups(db(), tenant().id);
        expect(stored && groupLanguages(stored)).toEqual([
          [MOCK_EN.language, MOCK_EN.id],
          [recreated.language, recreated.id],
        ]);
        expect(
          await readTestGroupReferenceIds(db(), tenant().id, group._id),
        ).toEqual([MOCK_EN.id, recreated.id].sort());
      });

      it('replaces the Dutch entry when only another tenant has a page with its id', async () => {
        const otherTenant = await insertTestTenant(db());
        await insertTestTranslatedPage(
          db(),
          otherTenant.id,
          MOCK_NL,
          LANDING_PAGE_TYPE,
        );
        const recreated = mockTranslation(LOCALE_ISO_CODES.NL);

        await createTranslation(recreated);

        const [stored] = await readTestTranslationGroups(db(), tenant().id);
        expect(stored && groupLanguages(stored)).toEqual([
          [MOCK_EN.language, MOCK_EN.id],
          [recreated.language, recreated.id],
        ]);
      });

      it('writes nothing and says so when the Dutch version is in the trash', async () => {
        await insertTestTranslatedPage(
          db(),
          tenant().id,
          MOCK_NL,
          LANDING_PAGE_TYPE,
          { deletedAt: MOCK_DELETED_AT },
        );

        const result = await createTranslation(
          mockTranslation(LOCALE_ISO_CODES.NL),
        );

        expect(result).toMatchObject({
          ok: false,
          error: { id: MOCK_NL.id, isInTrash: true },
        });
        expect(await readTestContentDocuments(db(), tenant().id)).toHaveLength(
          3,
        );
      });

      describe('whose Dutch version is live', () => {
        beforeEach(async () => {
          await insertTestTranslatedPage(
            db(),
            tenant().id,
            MOCK_NL,
            LANDING_PAGE_TYPE,
          );
        });

        it('adds French and leaves the other entries as they were', async () => {
          await createTranslation(MOCK_FR);

          const [stored] = await readTestTranslationGroups(db(), tenant().id);
          expect(stored?.published).toMatchObject({
            translations: [
              ...(group['translations'] as unknown[]),
              expect.objectContaining({
                language: MOCK_FR.language,
                value: expect.objectContaining({ _ref: MOCK_FR.id }),
              }),
            ],
          });
        });

        it('writes nothing and returns the Dutch version', async () => {
          const versionBefore = await readContentVersion();

          const result = await createTranslation(
            mockTranslation(LOCALE_ISO_CODES.NL),
          );

          expect(result).toEqual({
            ok: false,
            error: {
              ...MOCK_NL,
              hasDraft: false,
              hasPublished: true,
              isInTrash: false,
            },
          });
          expect(
            await readTestContentDocuments(db(), tenant().id),
          ).toHaveLength(3);
          expect(await readContentVersion()).toBe(versionBefore);
        });
      });
    });
  });

  it('writes nothing when a one-per-language page already has that language', async () => {
    await insertTestTranslatedPage(db(), tenant().id, MOCK_EN, HOME_PAGE_TYPE);
    await insertTestTranslatedPage(db(), tenant().id, MOCK_NL, HOME_PAGE_TYPE);

    const result = await createTranslation(
      mockTranslation(LOCALE_ISO_CODES.NL),
      { type: HOME_PAGE_TYPE },
    );

    expect(result).toMatchObject({ ok: false, error: { id: MOCK_NL.id } });
    expect(await readTestTranslationGroups(db(), tenant().id)).toEqual([]);
  });
});
