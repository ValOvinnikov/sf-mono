import messages from '@platform/i18n/messages/en.json';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import {
  mockMediaLibrary,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantMediaPage from './page';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock('@platform/server/content/media/load-media-library', () => ({
  loadMediaLibrary: vi.fn(),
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
      mockMediaLibrary({ tiles: [], total: 0 }),
    );
  });

  it('404s whoever the content gate turns away from the routed site', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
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
});
