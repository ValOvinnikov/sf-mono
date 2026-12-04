import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import {
  MOCK_LINK_TITLE,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_HEADER_LINK_ID,
  MOCK_MENU_LINK_ID,
  MOCK_SUB_LINK_ID,
  mockNavigationDocument,
} from '@platform/testing/content-editor/navigation-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { INTERNAL_REFERENCE_FIELD } from '@platform/utils/link-document-type/link-document-type';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
} from '@platform/utils/menu-items/menu-items';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { loadMenuLinks } from './load-menu-links';

vi.mock('@platform/server/content-editor/list-content-rows', () => ({
  listContentRows: vi.fn(),
}));
vi.mock('@shinefold/db');

const MOCK_TENANT = { id: MOCK_TENANT_ID, locale: LOCALE_ISO_CODES.EN };
const MOCK_PAGE_ID = mockPageId();
const MOCK_LINK = mockLinkDocument({
  _id: MOCK_MENU_LINK_ID,
  [INTERNAL_REFERENCE_FIELD]: {
    _type: SANITY_BUILT_IN_TYPE.REFERENCE,
    _ref: MOCK_PAGE_ID,
  },
});

const { getContentDocuments } = vi.mocked(queries.contentDocuments);

describe(loadMenuLinks, () => {
  it('reads nothing for a menu with no links', async () => {
    await expect(
      loadMenuLinks(
        MOCK_TENANT,
        mockNavigationDocument({
          [MENU_ITEMS_FIELD]: [],
          [HEADER_ACTION_FIELD]: undefined,
        }),
      ),
    ).resolves.toEqual({ links: {}, pages: {} });
    expect(getContentDocuments).not.toHaveBeenCalled();
  });

  it('reads the drafts of every link in the menu, sub-items and header included', async () => {
    getContentDocuments.mockResolvedValueOnce([]);

    await loadMenuLinks(MOCK_TENANT, mockNavigationDocument());

    expect(getContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      expect.arrayContaining([
        MOCK_MENU_LINK_ID,
        MOCK_SUB_LINK_ID,
        MOCK_HEADER_LINK_ID,
      ]),
      CONTENT_COPY.DRAFT,
    );
  });

  it('keys each link by its id, with the pages the links go to', async () => {
    getContentDocuments.mockResolvedValueOnce([
      mockStoredContentDocument({ document: MOCK_LINK }),
    ]);
    vi.mocked(listContentRows).mockResolvedValueOnce([
      mockContentListRow({ id: MOCK_PAGE_ID }),
    ]);

    const { links, pages } = await loadMenuLinks(
      MOCK_TENANT,
      mockNavigationDocument(),
    );

    expect(links).toEqual({ [MOCK_MENU_LINK_ID]: MOCK_LINK });
    expect(pages[MOCK_PAGE_ID]?.title).toBe(MOCK_LINK_TITLE);
  });
});
