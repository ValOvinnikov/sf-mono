import { faker } from '@faker-js/faker';
import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { findMissingLocalizedPaths } from '@shinefold/config/content-model';
import { mockLocalizedEntry } from '@shinefold/config/testing/content-model/content-value';
import {
  findMockLocalizedType,
  MOCK_LOCALIZED_DOCUMENT_TYPE,
  mockLocalizedDocuments,
} from '@shinefold/config/testing/content-model/localized-document';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_TITLE_PATH_BY_TYPE,
} from '@shinefold/db/testing/content-documents/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { hasLength } from '@shinefold/utils/primitives';
import { omit } from 'remeda';

import { listContentDocumentRows } from './list-content-document-rows';

vi.mock('@shinefold/db/client');

faker.seed(8510);

const { EN, NL, FR } = LOCALE_ISO_CODES;
const OFFERED_LANGUAGES: TLocaleIsoCode[] = [NL, FR];

const documents = mockLocalizedDocuments();
const sharedDocumentCases = Object.entries(omit(documents, ['itemKey'])).map(
  ([name, document]) => ({ name, document }),
);

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

function buildSharedDocument(fields: Record<string, unknown>) {
  return buildTestContentDocument({ ...fields, language: undefined });
}

async function insertShared(fields: Record<string, unknown>) {
  await insertTestContentDocument(db(), tenant().id, {
    draft: buildSharedDocument(fields),
  });
}

async function listMissingLanguages(languages = OFFERED_LANGUAGES) {
  const [row] = await listContentDocumentRows(
    tenant().id,
    MOCK_TITLE_PATH_BY_TYPE,
    {},
    { defaultLanguage: EN, languages },
  );

  return row?.missingLanguages;
}

function findModelMissingLanguages(document: Record<string, unknown>) {
  return OFFERED_LANGUAGES.filter((language) =>
    hasLength(
      findMissingLocalizedPaths(document, MOCK_LOCALIZED_DOCUMENT_TYPE, {
        defaultLanguage: EN,
        language,
        findType: findMockLocalizedType,
      }),
    ),
  );
}

describe(listContentDocumentRows, () => {
  describe('with languages', () => {
    it('reports no missing language when every per-language value has each language', async () => {
      await insertShared(documents.complete);

      expect(await listMissingLanguages([NL])).toEqual([]);
    });

    it('reports a language missing from a nested per-language value', async () => {
      const ctaLabel = [mockLocalizedEntry(EN, faker.lorem.words())];
      await insertShared({ cta: { label: ctaLabel } });

      expect(await listMissingLanguages()).toEqual(OFFERED_LANGUAGES);
    });

    it.each([
      { case: 'only spaces', document: documents.spacesOnly },
      { case: 'an empty block list', document: documents.emptyBlocks },
    ])('counts a value of $case as missing', async ({ document }) => {
      await insertShared(document);

      expect(await listMissingLanguages([NL])).toEqual([NL]);
    });

    it('never reports a language for a value empty in the default language', async () => {
      await insertShared(documents.emptyDefault);

      expect(await listMissingLanguages()).toEqual([]);
    });

    it.each([
      { case: 'missing', draft: documents.defaultOnly, expected: [NL] },
      { case: 'complete', draft: documents.complete, expected: [] },
    ])(
      'judges a document with both copies by its $case draft',
      async ({ draft, expected }) => {
        await insertTestContentDocument(db(), tenant().id, {
          draft: buildSharedDocument(draft),
          published: buildSharedDocument(
            draft === documents.complete
              ? documents.defaultOnly
              : documents.complete,
          ),
        });

        expect(await listMissingLanguages([NL])).toEqual(expected);
      },
    );

    it('reports only the languages asked for, in their order', async () => {
      await insertShared(documents.defaultOnly);

      expect(await listMissingLanguages([FR, EN, NL])).toEqual([FR, NL]);
    });

    it('reports nothing for a document that exists per language', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: buildTestContentDocument({ ...documents.defaultOnly }),
      });

      expect(await listMissingLanguages()).toEqual([]);
    });

    it.each(sharedDocumentCases)(
      'reports the languages the content model finds missing in $name',
      async ({ document }) => {
        await insertShared(document);

        expect(await listMissingLanguages()).toEqual(
          findModelMissingLanguages(document),
        );
      },
    );
  });

  it('reports no languages when none are asked for', async () => {
    await insertShared(documents.defaultOnly);

    const [row] = await listContentDocumentRows(
      tenant().id,
      MOCK_TITLE_PATH_BY_TYPE,
    );

    expect(row?.missingLanguages).toBeUndefined();
  });
});
