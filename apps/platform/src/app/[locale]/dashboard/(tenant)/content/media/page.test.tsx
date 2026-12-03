import messages from '@platform/i18n/messages/en.json';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { loadMediaLibrary } from '@platform/server/content/media/load-media-library';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import {
  mockMediaImageDetails,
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
const CONTEXT = mockContentEditorContext();
const TILE = mockMediaTile();
const OPEN_IMAGE = mockMediaImageDetails({ id: TILE.id });
const LIBRARY = {
  tiles: [TILE],
  total: 1,
  totalPages: 1,
  openImage: undefined,
  uploadLimits: undefined,
};

const setup = customRenderAsync(DashboardMediaPage, {
  searchParams: Promise.resolve({ sort: MEDIA_SORT.NAME, image: TILE.id }),
});

describe(`<${DashboardMediaPage.name}/>`, () => {
  beforeEach(() => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValue(CONTEXT);
    vi.mocked(loadMediaLibrary).mockResolvedValue(LIBRARY);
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
        tenant: CONTEXT.tenant,
        listQuery: {
          search: '',
          sort: MEDIA_SORT.NAME,
          page: 1,
          image: TILE.id,
        },
        basePath: adminRoutes.dashboardMedia(),
      });
      expect(heading).toBeVisible();
    });

    it('shows the grid without a panel', () => {
      const tileLink = screen.getByRole('link', { name: TILE.filename });
      const panel = screen.queryByRole('complementary', {
        name: detailsLabel,
      });

      expect(tileLink).toBeVisible();
      expect(panel).not.toBeInTheDocument();
    });
  });

  it('shows the open image’s details', async () => {
    vi.mocked(loadMediaLibrary).mockResolvedValueOnce({
      ...LIBRARY,
      openImage: OPEN_IMAGE,
    });
    await setup();

    const panel = screen.getByRole('complementary', { name: detailsLabel });

    expect(panel).toBeInTheDocument();
  });
});
