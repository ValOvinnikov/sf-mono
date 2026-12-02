import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  HOME_PAGE_TYPE,
  LANDING_PAGE_TYPE,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTranslatedPage,
  insertTestTranslationGroup,
  mockTranslation,
} from '@shinefold/db/testing/content-documents/translation-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { listContentDocumentTranslations } from './list-content-document-translations';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const MOCK_EN = mockTranslation(LOCALE_ISO_CODES.EN);
const MOCK_NL = mockTranslation(LOCALE_ISO_CODES.NL);
const MOCK_FR = mockTranslation(LOCALE_ISO_CODES.FR);

describe(listContentDocumentTranslations, () => {
  describe('given an English landing page', () => {
    beforeEach(async () => {
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_EN,
        LANDING_PAGE_TYPE,
        { hasDraft: true },
      );
    });

    it('lists the versions in its group with their copies and trash state', async () => {
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_NL,
        LANDING_PAGE_TYPE,
        { deletedAt: MOCK_DELETED_AT },
      );
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_FR,
        LANDING_PAGE_TYPE,
      );
      await insertTestTranslationGroup(
        db(),
        tenant().id,
        [MOCK_EN, MOCK_NL],
        LANDING_PAGE_TYPE,
      );

      expect(
        await listContentDocumentTranslations(tenant().id, MOCK_EN.id),
      ).toEqual([
        { ...MOCK_EN, hasDraft: true, hasPublished: true, isInTrash: false },
        { ...MOCK_NL, hasDraft: false, hasPublished: true, isInTrash: true },
      ]);
    });

    it('leaves out a group entry whose document no longer exists', async () => {
      await insertTestTranslationGroup(
        db(),
        tenant().id,
        [MOCK_EN, MOCK_NL],
        LANDING_PAGE_TYPE,
      );

      const translations = await listContentDocumentTranslations(
        tenant().id,
        MOCK_EN.id,
      );

      expect(translations.map(({ id }) => id)).toEqual([MOCK_EN.id]);
    });

    it('lists only the page itself when it has no group', async () => {
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_NL,
        LANDING_PAGE_TYPE,
      );

      const translations = await listContentDocumentTranslations(
        tenant().id,
        MOCK_EN.id,
      );

      expect(translations.map(({ id }) => id)).toEqual([MOCK_EN.id]);
    });

    it("never reads another tenant's group", async () => {
      const otherTenant = await insertTestTenant(db());
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_NL,
        LANDING_PAGE_TYPE,
      );
      await insertTestTranslationGroup(
        db(),
        otherTenant.id,
        [MOCK_EN, MOCK_NL],
        LANDING_PAGE_TYPE,
      );

      const translations = await listContentDocumentTranslations(
        tenant().id,
        MOCK_EN.id,
      );

      expect(translations.map(({ id }) => id)).toEqual([MOCK_EN.id]);
    });
  });

  describe('given an English Home page', () => {
    beforeEach(async () => {
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_EN,
        HOME_PAGE_TYPE,
      );
    });

    it('lists every Home page of the site, one per language', async () => {
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_NL,
        HOME_PAGE_TYPE,
      );
      await insertTestTranslatedPage(
        db(),
        tenant().id,
        MOCK_FR,
        LANDING_PAGE_TYPE,
      );

      const translations = await listContentDocumentTranslations(
        tenant().id,
        MOCK_NL.id,
      );

      expect(translations.map(({ id }) => id)).toEqual([
        MOCK_EN.id,
        MOCK_NL.id,
      ]);
    });

    it("never lists another tenant's documents", async () => {
      const otherTenant = await insertTestTenant(db());
      await insertTestTranslatedPage(
        db(),
        otherTenant.id,
        MOCK_NL,
        HOME_PAGE_TYPE,
      );

      const translations = await listContentDocumentTranslations(
        tenant().id,
        MOCK_EN.id,
      );

      expect(translations.map(({ id }) => id)).toEqual([MOCK_EN.id]);
    });
  });

  it('lists nothing for a document that does not exist', async () => {
    expect(
      await listContentDocumentTranslations(tenant().id, MOCK_EN.id),
    ).toEqual([]);
  });
});
