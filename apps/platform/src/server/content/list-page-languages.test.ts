import { mockPageTranslation } from '@platform/testing/content-editor/content-language-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { listPageLanguages } from './list-page-languages';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentTranslations: vi.fn() },
  },
}));

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_PAGE_ID = mockPageId();

describe(listPageLanguages, () => {
  it('lists the languages a page has a version in and whether each is published, leaving out versions in the trash', async () => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentTranslations,
    ).mockResolvedValueOnce([
      mockPageTranslation({ id: MOCK_PAGE_ID, language: undefined }),
      mockPageTranslation({ language: NL, isInTrash: true }),
      mockPageTranslation({ language: FR, hasPublished: false }),
    ]);

    const languages = await listPageLanguages(MOCK_TENANT_ID, MOCK_PAGE_ID, EN);

    expect(
      queries.contentDocuments.listContentDocumentTranslations,
    ).toHaveBeenCalledWith(MOCK_TENANT_ID, MOCK_PAGE_ID);
    expect(languages).toEqual([
      { language: EN, isPublished: true },
      { language: FR, isPublished: false },
    ]);
  });
});
