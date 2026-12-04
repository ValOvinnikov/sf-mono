import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import {
  MOCK_LINK_TITLE,
  MOCK_LINK_TYPE_NAME,
} from '@platform/testing/content-editor/fixtures';
import {
  mockContentDocumentHref,
  mockContentListQuery,
  mockContentListRow,
  mockContentListTarget,
} from '@platform/testing/content-editor/list-fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { loadContentList } from './load-content-list';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentRows: vi.fn() },
    tenants: { selectLiveLocalesWithin: vi.fn() },
  },
}));

const TENANT = mockReadyTenant();
const MOCK_LIVE_LANGUAGES = [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL];
const loadListFaker = createMockFaker(8738);
const MOCK_PAGE = loadListFaker.number.int({ min: 2, max: 9 });

describe(loadContentList, () => {
  beforeEach(() => {
    vi.mocked(queries.tenants.selectLiveLocalesWithin).mockReturnValue(
      MOCK_LIVE_LANGUAGES,
    );
    vi.mocked(
      queries.contentDocuments.listContentDocumentRows,
    ).mockResolvedValue([mockContentListRow()]);
  });

  it('lists the section in the site’s languages with editor links', async () => {
    const list = await loadContentList(
      TENANT,
      mockContentListTarget(),
      mockContentListQuery(),
    );

    expect(
      queries.contentDocuments.listContentDocumentRows,
    ).toHaveBeenCalledExactlyOnceWith(
      TENANT.id,
      { [MOCK_LINK_TYPE_NAME]: TITLE_FIELD },
      {},
      { defaultLanguage: TENANT.locale, languages: MOCK_LIVE_LANGUAGES },
    );
    expect(list.rows).toEqual([
      expect.objectContaining({
        languages: MOCK_LIVE_LANGUAGES,
        href: mockContentDocumentHref(),
      }),
    ]);
  });

  it('opens each editor with the list’s search, status and page', async () => {
    const list = await loadContentList(
      TENANT,
      mockContentListTarget(),
      mockContentListQuery({
        status: CONTENT_LIST_STATUS.DRAFT,
        search: MOCK_LINK_TITLE,
        page: MOCK_PAGE,
      }),
    );
    const listState = new URLSearchParams({
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: CONTENT_LIST_STATUS.DRAFT,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: MOCK_LINK_TITLE,
      [CONTENT_LIST_SEARCH_PARAM.PAGE]: String(MOCK_PAGE),
    });

    expect(list.rows).toEqual([
      expect.objectContaining({
        href: `${mockContentDocumentHref()}?${listState}`,
      }),
    ]);
  });
});
