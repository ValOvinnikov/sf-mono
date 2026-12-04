import {
  CONTENT_SECTION,
  SITE_DETAILS_DOCUMENT_ID,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { listAssetUsersAction } from '@platform/server/content/media/list-asset-users-action';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import {
  mockMediaImageDetails,
  mockMediaLibrary,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { mockMediaImageUse } from '@platform/testing/media/use-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantMediaPage, { generateMetadata } from './page';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock('@platform/server/content/media/load-media-library', () => ({
  loadMediaLibrary: vi.fn(),
}));
vi.mock('@platform/server/content/media/list-asset-users-action', () => ({
  listAssetUsersAction: vi.fn(),
}));

const MOCK_CONTEXT = mockContentEditorContext();
const MOCK_PAGE = 2;

const setup = customRenderAsync(TenantMediaPage, {
  params: Promise.resolve({ tenantId: MOCK_TENANT_ID }),
  searchParams: Promise.resolve({ page: String(MOCK_PAGE) }),
});

describe(`<${TenantMediaPage.name}/>`, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(loadMediaLibrary).mockResolvedValue(
      mockMediaLibrary({ tiles: [], total: 0, isLibraryEmpty: true }),
    );
  });

  describe('for whoever the content gate turns away from the routed site', () => {
    beforeEach(() => {
      vi.mocked(requireContentEditor).mockRejectedValueOnce(
        new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
      );
    });

    it('404s the page', async () => {
      await expect(setup()).rejects.toThrow(
        NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
      );
      expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    });

    it('404s the title', async () => {
      await expect(
        generateMetadata({
          params: Promise.resolve({ tenantId: MOCK_TENANT_ID }),
        }),
      ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    });
  });

  it('loads the routed site’s Media page the address asks for', async () => {
    await setup();
    const emptyTitle = screen.getByText(
      messages.contentEditor.media.emptyTitle,
    );

    expect(loadMediaLibrary).toHaveBeenCalledWith({
      tenant: MOCK_CONTEXT.tenant,
      listQuery: mockMediaListQuery({ page: MOCK_PAGE, image: undefined }),
      basePath: adminRoutes.tenantMedia(MOCK_TENANT_ID),
    });
    expect(emptyTitle).toBeVisible();
  });

  it('links a use on Site details to the routed site’s Site details', async () => {
    const image = mockMediaImageDetails();
    const { title } = mockMediaImageUse();
    vi.mocked(loadMediaLibrary).mockResolvedValueOnce(
      mockMediaLibrary({ openImage: image }),
    );
    vi.mocked(listAssetUsersAction).mockResolvedValueOnce([
      {
        id: SITE_DETAILS_DOCUMENT_ID,
        title,
        section: CONTENT_SECTION.SITE_DETAILS,
      },
    ]);
    await customRenderAsync(TenantMediaPage, {
      params: Promise.resolve({ tenantId: MOCK_TENANT_ID }),
      searchParams: Promise.resolve({ image: image.id }),
    })();

    const useLink = screen.getByRole('link', { name: title });

    expect(useLink).toHaveAttribute(
      'href',
      adminRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.SITE_DETAILS),
    );
  });
});
