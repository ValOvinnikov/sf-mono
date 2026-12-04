import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { findContentDocumentOfTypes } from '@platform/server/content-editor/load-content-editor-document';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { loadGuidePage } from './load-guide-page';

vi.mock('@platform/server/content-editor/load-content-editor-document', () => ({
  findContentDocumentOfTypes: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentTranslations: vi.fn(),
      getContentDocument: vi.fn(),
    },
  },
}));

const { listContentDocumentTranslations, getContentDocument } = vi.mocked(
  queries.contentDocuments,
);

const MOCK_ENGLISH_ID = mockPageId();
const MOCK_DUTCH_ID = mockPageId();
const MOCK_ENGLISH_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_ENGLISH_ID,
});
const MOCK_DUTCH_LOADED = mockContentEditorDocument({
  document: mockLandingPageDocument({
    _id: MOCK_DUTCH_ID,
    language: LOCALE_ISO_CODES.NL,
  }),
});

const load = (pageId: string) =>
  loadGuidePage(MOCK_TENANT_ID, LOCALE_ISO_CODES.EN, pageId);

describe(loadGuidePage, () => {
  beforeEach(() => {
    listContentDocumentTranslations.mockResolvedValue([
      {
        id: MOCK_ENGLISH_ID,
        language: LOCALE_ISO_CODES.EN,
        hasDraft: false,
        hasPublished: true,
        isInTrash: false,
      },
    ]);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_ENGLISH_DOCUMENT }),
    );
  });

  it("loads a page in another language with the default language's page", async () => {
    vi.mocked(findContentDocumentOfTypes).mockResolvedValue(MOCK_DUTCH_LOADED);

    await expect(load(MOCK_DUTCH_ID)).resolves.toEqual({
      loaded: MOCK_DUTCH_LOADED,
      defaultLanguagePage: MOCK_ENGLISH_DOCUMENT,
    });
    expect(findContentDocumentOfTypes).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [ADDED_PAGE_TYPE],
      MOCK_DUTCH_ID,
    );
  });

  it('loads a page in the default language on its own', async () => {
    const loaded = mockContentEditorDocument({
      document: MOCK_ENGLISH_DOCUMENT,
    });
    vi.mocked(findContentDocumentOfTypes).mockResolvedValue(loaded);

    await expect(load(MOCK_ENGLISH_ID)).resolves.toEqual({
      loaded,
      defaultLanguagePage: undefined,
    });
    expect(listContentDocumentTranslations).not.toHaveBeenCalled();
  });

  it('finds no page that is not a landing page', async () => {
    vi.mocked(findContentDocumentOfTypes).mockResolvedValue(undefined);

    await expect(load(MOCK_DUTCH_ID)).resolves.toBeUndefined();
  });
});
