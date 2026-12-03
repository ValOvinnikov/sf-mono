import messages from '@platform/i18n/messages/en.json';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import {
  mockMediaImageDetails,
  mockMediaLibrary,
  mockMediaListQuery,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { MEDIA_SORT } from '@shinefold/config/constants';

import DashboardMediaPage from './page';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireDashboardContentEditor: vi.fn(),
}));
vi.mock('@platform/server/content/media/load-media-library', () => ({
  loadMediaLibrary: vi.fn(),
}));

const { title, detailsLabel } = messages.contentEditor.media;
const MOCK_CONTEXT = mockContentEditorContext();
const MOCK_TILE = mockMediaTile();
const MOCK_OPEN_IMAGE = mockMediaImageDetails({ id: MOCK_TILE.id });
const MOCK_LIBRARY = mockMediaLibrary({ tiles: [MOCK_TILE] });

const setup = customRenderAsync(DashboardMediaPage, {
  searchParams: Promise.resolve({ sort: MEDIA_SORT.NAME, image: MOCK_TILE.id }),
});

describe(`<${DashboardMediaPage.name}/>`, () => {
  beforeEach(() => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(loadMediaLibrary).mockResolvedValue(MOCK_LIBRARY);
  });

  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  describe('when the open image is not found', () => {
    beforeEach(async () => {
      await setup();
    });

    it('loads the list the address asks for on the dashboard’s Media page', () => {
      const heading = screen.getByRole('heading', { level: 1, name: title });

      expect(loadMediaLibrary).toHaveBeenCalledWith({
        tenant: MOCK_CONTEXT.tenant,
        listQuery: mockMediaListQuery({
          sort: MEDIA_SORT.NAME,
          image: MOCK_TILE.id,
        }),
        basePath: adminRoutes.dashboardMedia(),
      });
      expect(heading).toBeVisible();
    });

    it('shows the grid without a panel', () => {
      const tileLink = screen.getByRole('link', { name: MOCK_TILE.filename });
      const panel = screen.queryByRole('complementary', {
        name: detailsLabel,
      });

      expect(tileLink).toBeVisible();
      expect(panel).not.toBeInTheDocument();
    });
  });

  it('shows the open image’s details', async () => {
    vi.mocked(loadMediaLibrary).mockResolvedValueOnce({
      ...MOCK_LIBRARY,
      openImage: MOCK_OPEN_IMAGE,
    });
    await setup();

    const panel = screen.getByRole('complementary', { name: detailsLabel });

    expect(panel).toBeInTheDocument();
  });
});
