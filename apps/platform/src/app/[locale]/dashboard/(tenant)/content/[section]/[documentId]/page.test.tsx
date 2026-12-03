import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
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
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import DashboardContentDocumentPage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-content-editor-document');
vi.mock('@platform/server/content-editor/load-site-currency');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));

const MOCK_TENANT = mockReadyTenant();

const setup = (section: string = CONTENT_SECTION.LINKS) =>
  customRenderAsync(DashboardContentDocumentPage, {
    params: Promise.resolve({ section, documentId: MOCK_CONTENT_DOCUMENT_ID }),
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

  it('opens the document in its editor', async () => {
    await setup();
    const title = screen.getByRole('heading', {
      level: 1,
      name: MOCK_LINK_TITLE,
    });

    expect(title).toBeInTheDocument();
  });
});
