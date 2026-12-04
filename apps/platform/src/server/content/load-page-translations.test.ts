import { TRANSLATION_STATE } from '@platform/constants/content-language';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_COPY_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import type { TContentDocumentTranslation } from '@shinefold/db/queries/content-documents/list-content-document-translations';

import { loadPageTranslations } from './load-page-translations';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentTranslations: vi.fn() },
  },
}));

const { EN, NL, FR } = LOCALE_ISO_CODES;
const TENANT = mockReadyTenant({ additionalLocales: [NL, FR] });
const listTranslations = vi.mocked(
  queries.contentDocuments.listContentDocumentTranslations,
);

const mockTranslation = (
  overrides: Partial<TContentDocumentTranslation>,
): TContentDocumentTranslation => ({
  id: MOCK_CONTENT_DOCUMENT_ID,
  language: EN,
  hasDraft: true,
  hasPublished: true,
  isInTrash: false,
  ...overrides,
});

describe(loadPageTranslations, () => {
  it('reads nothing for a document that is not a page per language', async () => {
    const translations = await loadPageTranslations(TENANT, mockLinkDocument());

    expect(translations).toBeUndefined();
    expect(listTranslations).not.toHaveBeenCalled();
  });

  it('maps each language to its version, and marks the missing and trashed ones', async () => {
    listTranslations.mockResolvedValueOnce([
      mockTranslation({}),
      mockTranslation({ id: MOCK_COPY_DOCUMENT_ID, language: NL }),
    ]);

    const translations = await loadPageTranslations(
      TENANT,
      mockLandingPageDocument(),
    );

    expect(translations).toEqual({
      language: EN,
      versionIds: {
        [EN]: MOCK_CONTENT_DOCUMENT_ID,
        [NL]: MOCK_COPY_DOCUMENT_ID,
      },
      states: { [FR]: TRANSLATION_STATE.MISSING },
    });
  });

  it('marks a version in the trash as in the trash, not as missing', async () => {
    listTranslations.mockResolvedValueOnce([
      mockTranslation({
        id: MOCK_COPY_DOCUMENT_ID,
        language: NL,
        isInTrash: true,
      }),
    ]);

    const translations = await loadPageTranslations(
      TENANT,
      mockLandingPageDocument(),
    );

    expect(translations?.states[NL]).toBe(TRANSLATION_STATE.IN_TRASH);
    expect(translations?.versionIds[NL]).toBeUndefined();
  });

  it('says a missing cookie statement is being added', async () => {
    listTranslations.mockResolvedValueOnce([mockTranslation({})]);

    const translations = await loadPageTranslations(
      TENANT,
      mockLandingPageDocument({ _type: LOCKED_PAGE_TYPE }),
    );

    expect(translations?.states[NL]).toBe(TRANSLATION_STATE.BEING_ADDED);
  });
});
