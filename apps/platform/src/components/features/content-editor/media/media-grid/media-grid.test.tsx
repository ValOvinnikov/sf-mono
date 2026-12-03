import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MEDIA_PAGE_SIZE, MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import {
  customRender,
  fireEvent,
  screen,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_FILENAME,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { mockLocaleRouterPush } from '@platform/testing/mock-locale-router';
import { mediaListHref } from '@platform/utils/media-list-query/media-list-query';
import { BYTES_PER_MB, MEDIA_SORT } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import type { TMediaUploadItem } from '../use-media-upload-items';

import { MediaGrid, type TMediaGridUpload } from './media-grid';

vi.mock('@platform/i18n/navigation');

const t = makeEnTranslator('contentEditor.media');
const BASE_PATH = '/dashboard/content/media';
const SEARCH = 'harbour';
const PROGRESS_PERCENT = 62;
const FILES_DRAG = { files: [], types: ['Files'] };
const REFUSAL = makeEnTranslator('uploadErrors')('storageFull');
const DROP_TILE_NAME = new RegExp(t('dropTitle'));
const LIST_QUERY = { search: '', sort: MEDIA_SORT.NEWEST, page: 1 };
const TILES = [mockMediaTile(), mockMediaTile()];
const [OPEN_TILE, CLOSED_TILE] = TILES;

const mockUploadItem = (
  overrides: Partial<TMediaUploadItem> = {},
): TMediaUploadItem => ({
  id: MOCK_MEDIA_FILENAME,
  name: MOCK_MEDIA_FILENAME,
  progress: 0,
  phase: MEDIA_UPLOAD_PHASE.UPLOADING,
  ...overrides,
});

const mockUpload = (
  overrides: Partial<TMediaGridUpload> = {},
): TMediaGridUpload => ({
  uploads: [],
  uploadLimitBytes: 10 * BYTES_PER_MB,
  onFiles: vi.fn(),
  onChoose: vi.fn(),
  onDismiss: vi.fn(),
  ...overrides,
});

const setup = customRender(MediaGrid, {
  tiles: TILES,
  total: TILES.length,
  totalPages: 1,
  listQuery: LIST_QUERY,
  basePath: BASE_PATH,
  upload: mockUpload(),
});

describe(`<${MediaGrid.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('with images and room to upload', () => {
    let upload: TMediaGridUpload;

    beforeEach(() => {
      upload = mockUpload();
      setup({ upload });
    });

    it.each(TILES)('links $filename to its details', ({ id, filename }) => {
      const tileLink = screen.getByRole('link', { name: filename });

      expect(tileLink).toHaveAttribute(
        'href',
        mediaListHref(BASE_PATH, { ...LIST_QUERY, image: id }),
      );
    });

    it('opens the file chooser from the drop tile, which names the limit', async () => {
      const dropTile = screen.getByRole('button', { name: DROP_TILE_NAME });

      await user.click(dropTile);

      expect(upload.onChoose).toHaveBeenCalledOnce();
      expect(dropTile).toHaveAccessibleName(
        new RegExp(t('dropLimit', { size: '10 MB' })),
      );
    });

    it('uploads the files dropped on the grid', () => {
      const files = [new File([''], MOCK_MEDIA_FILENAME)];
      const grid = screen.getByRole('list');

      fireEvent.drop(grid, { dataTransfer: { ...FILES_DRAG, files } });

      expect(upload.onFiles).toHaveBeenCalledWith(files);
    });

    it('says to drop while files are dragged over the grid', () => {
      const grid = screen.getByRole('list');

      fireEvent.dragEnter(grid, { dataTransfer: FILES_DRAG });
      const dropTile = screen.getByRole('button', {
        name: new RegExp(t('dropToUpload')),
      });

      expect(dropTile).toBeVisible();
    });
  });

  describe('navigating the list', () => {
    let push: ReturnType<typeof mockLocaleRouterPush>;

    beforeEach(() => {
      push = mockLocaleRouterPush();
      setup();
    });

    it('searches from the first page', async () => {
      const searchBox = screen.getByRole('searchbox', {
        name: t('searchLabel'),
      });

      await user.type(searchBox, `${SEARCH}{Enter}`);

      expect(push).toHaveBeenCalledWith(
        mediaListHref(BASE_PATH, { ...LIST_QUERY, search: SEARCH }),
      );
    });

    it('sorts by the chosen order', async () => {
      const sortSelect = screen.getByRole('combobox', { name: t('sortLabel') });

      await user.click(sortSelect);
      const largestOption = screen.getByRole('option', {
        name: t(`sorts.${MEDIA_SORT.LARGEST}`),
      });
      await user.click(largestOption);

      expect(push).toHaveBeenCalledWith(
        mediaListHref(BASE_PATH, { ...LIST_QUERY, sort: MEDIA_SORT.LARGEST }),
      );
    });
  });

  it('marks only the open image as current', () => {
    setup({ listQuery: { ...LIST_QUERY, image: OPEN_TILE!.id } });

    const openLink = screen.getByRole('link', { name: OPEN_TILE!.filename });
    const closedLink = screen.getByRole('link', {
      name: CLOSED_TILE!.filename,
    });

    expect(openLink).toHaveAttribute(ARIA_ATTRIBUTE.CURRENT, String(true));
    expect(closedLink).not.toHaveAttribute(ARIA_ATTRIBUTE.CURRENT);
  });

  it('shows a file in flight with its progress', () => {
    setup({
      upload: mockUpload({
        uploads: [mockUploadItem({ progress: PROGRESS_PERCENT })],
      }),
    });

    const progressText = screen.getByText(
      t('uploading', { percent: PROGRESS_PERCENT }),
    );
    const meter = screen.getByRole('meter', { name: MOCK_MEDIA_FILENAME });

    expect(progressText).toBeVisible();
    expect(meter).toBeVisible();
  });

  it('shows a refused file’s reason until it is dismissed', async () => {
    const upload = mockUpload({
      uploads: [
        mockUploadItem({ phase: MEDIA_UPLOAD_PHASE.REFUSED, refusal: REFUSAL }),
      ],
    });
    setup({ upload });

    const [reason] = screen.getAllByText(REFUSAL);
    const dismissButton = screen.getByRole('button', { name: t('dismiss') });
    await user.click(dismissButton);

    expect(reason).toBeVisible();
    expect(upload.onDismiss).toHaveBeenCalledWith(MOCK_MEDIA_FILENAME);
  });

  it('announces an uploaded file', () => {
    setup({
      upload: mockUpload({
        uploads: [mockUploadItem({ phase: MEDIA_UPLOAD_PHASE.DONE })],
      }),
    });

    const announcement = screen.getByText(
      t('uploaded', { filename: MOCK_MEDIA_FILENAME }),
    );

    expect(announcement).toBeInTheDocument();
  });

  it('says the library is empty and keeps the drop tile', () => {
    setup({ tiles: [], total: 0 });

    const emptyTitle = screen.getByText(t('emptyTitle'));
    const emptyDescription = screen.getByText(t('emptyDescription'));
    const dropTile = screen.getByRole('button', { name: DROP_TILE_NAME });

    expect(emptyTitle).toBeVisible();
    expect(emptyDescription).toBeVisible();
    expect(dropTile).toBeVisible();
  });

  it('says when no image matches the search', () => {
    setup({
      tiles: [],
      total: 0,
      listQuery: { ...LIST_QUERY, search: SEARCH },
    });

    const noMatches = screen.getByText(t('noMatches', { search: SEARCH }));

    expect(noMatches).toBeVisible();
  });

  it('offers no upload when none is allowed', () => {
    setup({ upload: undefined });

    const dropTile = screen.queryByRole('button', { name: DROP_TILE_NAME });

    expect(dropTile).not.toBeInTheDocument();
  });

  it('pages through a long library', () => {
    const total = MEDIA_PAGE_SIZE + 1;
    setup({ total, totalPages: 2 });

    const showing = screen.getByText(
      t('showing', { from: 1, to: TILES.length, count: total }),
    );
    const pagination = screen.getByRole('navigation');

    expect(showing).toBeVisible();
    expect(pagination).toBeVisible();
  });
});
