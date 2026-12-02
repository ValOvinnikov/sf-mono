import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_LIST_PATH,
  MOCK_LINK_TYPE_NAME,
  mockContentListQuery,
  mockContentListRow,
} from '@platform/testing/content-editor/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { loadContentList } from './load-content-list';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentRows: vi.fn() },
    tenants: { selectLiveLocalesWithin: vi.fn() },
  },
}));

const TENANT = mockReadyTenant();
const LIVE_LANGUAGES = [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL];

describe(loadContentList, () => {
  beforeEach(() => {
    vi.mocked(queries.tenants.selectLiveLocalesWithin).mockReturnValue(
      LIVE_LANGUAGES,
    );
    vi.mocked(
      queries.contentDocuments.listContentDocumentRows,
    ).mockResolvedValue([mockContentListRow()]);
  });

  it('lists the section in the site’s languages with editor links', async () => {
    const list = await loadContentList(TENANT, {
      section: CONTENT_SECTION.LINKS,
      query: mockContentListQuery(),
      listPath: MOCK_CONTENT_LIST_PATH,
      locale: LOCALE_ISO_CODES.EN,
    });

    expect(
      queries.contentDocuments.listContentDocumentRows,
    ).toHaveBeenCalledExactlyOnceWith(
      TENANT.id,
      { [MOCK_LINK_TYPE_NAME]: TITLE_FIELD },
      {},
      { defaultLanguage: TENANT.locale, languages: LIVE_LANGUAGES },
    );
    expect(list.rows).toEqual([
      expect.objectContaining({
        languages: LIVE_LANGUAGES,
        href: `${MOCK_CONTENT_LIST_PATH}/${MOCK_CONTENT_DOCUMENT_ID}`,
      }),
    ]);
  });
});
