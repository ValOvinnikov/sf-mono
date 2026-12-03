import { CONTENT_LIST_VALUES_BY_TYPE } from '@platform/constants/content-type-values';
import {
  MOCK_LINK_TYPE_NAME,
  mockContentListRow,
} from '@platform/testing/content-editor/fixtures';
import {
  mockContentDocumentHref,
  mockContentListTarget,
  mockContentListQuery,
} from '@platform/testing/content-editor/list-fixtures';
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
const MOCK_LIVE_LANGUAGES = [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL];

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
      CONTENT_LIST_VALUES_BY_TYPE,
      { defaultLanguage: TENANT.locale, languages: MOCK_LIVE_LANGUAGES },
    );
    expect(list.rows).toEqual([
      expect.objectContaining({
        languages: MOCK_LIVE_LANGUAGES,
        href: mockContentDocumentHref(),
      }),
    ]);
  });
});
