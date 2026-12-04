import { CONTENT_SECTION } from '@platform/constants/content-editor';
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
  queries: { contentDocuments: { listContentDocumentRows: vi.fn() } },
}));

const { EN, NL } = LOCALE_ISO_CODES;
const TENANT = mockReadyTenant({ locale: EN, additionalLocales: [NL] });
const loadListFaker = createMockFaker(8738);
const MOCK_PAGE = loadListFaker.number.int({ min: 2, max: 9 });

describe(loadContentList, () => {
  beforeEach(() => {
    vi.mocked(
      queries.contentDocuments.listContentDocumentRows,
    ).mockResolvedValue([mockContentListRow()]);
  });

  it('lists the section in the site’s offered languages with editor links', async () => {
    const list = await loadContentList(
      TENANT,
      mockContentListTarget(),
      mockContentListQuery(),
      EN,
    );
    const [row] = list.rows;

    expect(
      queries.contentDocuments.listContentDocumentRows,
    ).toHaveBeenCalledExactlyOnceWith(
      TENANT.id,
      { [MOCK_LINK_TYPE_NAME]: TITLE_FIELD },
      {},
      { defaultLanguage: EN, languages: [EN, NL] },
    );
    expect(row?.languages).toEqual([EN, NL]);
    expect(row?.href).toBe(mockContentDocumentHref());
    expect(list.isMultilingual).toBe(true);
  });

  it('marks a one-language site', async () => {
    const list = await loadContentList(
      mockReadyTenant(),
      mockContentListTarget(),
      mockContentListQuery(),
      EN,
    );

    expect(list.isMultilingual).toBe(false);
  });

  it('keeps redirects in one language on a multilingual site', async () => {
    const list = await loadContentList(
      TENANT,
      mockContentListTarget({ section: CONTENT_SECTION.REDIRECTS }),
      mockContentListQuery(),
      EN,
    );

    expect(list.isMultilingual).toBe(false);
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
      EN,
    );
    const [row] = list.rows;
    const listState = new URLSearchParams({
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: CONTENT_LIST_STATUS.DRAFT,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: MOCK_LINK_TITLE,
      [CONTENT_LIST_SEARCH_PARAM.PAGE]: String(MOCK_PAGE),
    });

    expect(row?.href).toBe(`${mockContentDocumentHref()}?${listState}`);
  });
});
