import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import messages from '@platform/i18n/messages/en.json';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { loadContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import DashboardContentDocumentPage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-content-editor-document');
vi.mock('@platform/server/content-editor/load-site-currency');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));

const documentPageFaker = createMockFaker(8737);
const MOCK_TENANT = mockReadyTenant();
const MOCK_SEARCH = documentPageFaker.lorem.word();
const MOCK_PAGE = String(documentPageFaker.number.int({ min: 2, max: 9 }));
const LINKS_NAME = { name: messages.contentEditor.sections.links.name };

const setup = (
  section: string = CONTENT_SECTION.LINKS,
  search: Record<string, string> = {},
) =>
  customRenderAsync(DashboardContentDocumentPage, {
    params: Promise.resolve({ section, documentId: MOCK_CONTENT_DOCUMENT_ID }),
    searchParams: Promise.resolve(search),
  })();

describe(`<${DashboardContentDocumentPage.name}/>`, () => {
  beforeEach(() => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValue(
      mockMembershipContext(MOCK_TENANT),
    );
    vi.mocked(loadContentEditorDocument).mockResolvedValue({
      document: mockLinkDocument(),
      revision: MOCK_CONTENT_REVISION,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    });
  });

  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it.each([CONTENT_SECTION.TRASH, CONTENT_SECTION.SITE_DETAILS])(
    '404s a document under %s',
    async (section) => {
      await expect(setup(section)).rejects.toThrow(
        NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
      );
    },
  );

  describe('opened from a pasted address', () => {
    beforeEach(async () => {
      await setup();
    });

    it('opens the document in its editor', () => {
      const title = screen.getByRole('heading', {
        level: 1,
        name: MOCK_LINK_TITLE,
      });

      expect(title).toBeInTheDocument();
    });

    it('goes back to the list’s first page', () => {
      const backLink = screen.getByRole('link', LINKS_NAME);

      expect(backLink).toHaveAttribute(
        'href',
        adminRoutes.dashboardContent(CONTENT_SECTION.LINKS),
      );
    });
  });

  it('goes back to the list with the search, status and page it was left on', async () => {
    const listState = {
      [CONTENT_LIST_SEARCH_PARAM.STATUS]: CONTENT_LIST_STATUS.DRAFT,
      [CONTENT_LIST_SEARCH_PARAM.SEARCH]: MOCK_SEARCH,
      [CONTENT_LIST_SEARCH_PARAM.PAGE]: MOCK_PAGE,
    };
    await setup(CONTENT_SECTION.LINKS, listState);
    const backLink = screen.getByRole('link', LINKS_NAME);

    expect(backLink).toHaveAttribute(
      'href',
      `${adminRoutes.dashboardContent(CONTENT_SECTION.LINKS)}?${new URLSearchParams(listState)}`,
    );
  });
});
