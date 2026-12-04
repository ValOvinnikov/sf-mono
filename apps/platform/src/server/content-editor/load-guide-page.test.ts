import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { findContentDocumentOfTypes } from '@platform/server/content-editor/load-content-editor-document';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { loadGuidePage } from './load-guide-page';

vi.mock('@platform/server/content-editor/load-content-editor-document', () => ({
  findContentDocumentOfTypes: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentRules: { getDefaultLanguagePage: vi.fn() } },
}));

const { getDefaultLanguagePage } = vi.mocked(queries.contentRules);

const MOCK_DUTCH_LOADED = mockContentEditorDocument({
  document: mockLandingPageDocument({ language: LOCALE_ISO_CODES.NL }),
});
const MOCK_ENGLISH_DOCUMENT = mockLandingPageDocument();

const load = () =>
  loadGuidePage(MOCK_TENANT_ID, LOCALE_ISO_CODES.EN, MOCK_CONTENT_DOCUMENT_ID);

describe(loadGuidePage, () => {
  it("loads a landing page with the page the content rules call its default language's", async () => {
    vi.mocked(findContentDocumentOfTypes).mockResolvedValue(MOCK_DUTCH_LOADED);
    getDefaultLanguagePage.mockResolvedValue(MOCK_ENGLISH_DOCUMENT);

    await expect(load()).resolves.toEqual({
      loaded: MOCK_DUTCH_LOADED,
      defaultLanguagePage: MOCK_ENGLISH_DOCUMENT,
    });
    expect(findContentDocumentOfTypes).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [ADDED_PAGE_TYPE],
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(getDefaultLanguagePage).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_DUTCH_LOADED.document,
      LOCALE_ISO_CODES.EN,
    );
  });

  it('finds no page that is not a landing page', async () => {
    vi.mocked(findContentDocumentOfTypes).mockResolvedValue(undefined);

    await expect(load()).resolves.toBeUndefined();
  });
});
