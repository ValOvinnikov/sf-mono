import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MEDIA_PAGE_SIZE, MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import {
  customRender,
  fireEvent,
  type RenderResult,
  screen,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_FILENAME,
  MOCK_MEDIA_SEARCH,
  mockMediaGridTile,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { MOCK_STORAGE_NOTE_ID } from '@platform/testing/media/storage';
import { mockLocaleRouterPush } from '@platform/testing/mock-locale-router';
import { mediaListHref } from '@platform/utils/media-list-query/media-list-query';
import {
  BYTES_PER_MB,
  MEDIA_SORT,
  MEDIA_USAGE,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MediaGrid, type TMediaGridProps } from './media-grid';
import type { TMediaGridUpload } from './media-grid-upload';

vi.mock('@platform/i18n/navigation');

const t = makeEnTranslator('contentEditor.media');
const MOCK_PROGRESS_PERCENT = 62;
const MOCK_FILES_DRAG = { files: [], types: ['Files'] };
const MOCK_REFUSAL = makeEnTranslator('uploadErrors')('storageFull');
const MOCK_OTHER_FILENAME = `other-${MOCK_MEDIA_FILENAME}`;
const DROP_TILE_NAME = new RegExp(t('dropTitle'));
const MOCK_LIST_QUERY = mockMediaListQuery();
const MOCK_TILES = [mockMediaGridTile(), mockMediaGridTile()];
const MOCK_UNUSED_TILE = mockMediaGridTile({ isUsed: false });
const MOCK_LISTING = {
  tiles: MOCK_TILES,
  total: MOCK_TILES.length,
  totalPages: 1,
  isLibraryEmpty: false,
};
const MOCK_EMPTY_LISTING = { ...MOCK_LISTING, tiles: [], total: 0 };
const SEE_PLANS = t('storage.seePlans');
const [MOCK_OPEN_TILE, MOCK_CLOSED_TILE] = MOCK_TILES;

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
  isStorageFull: false,
  storageNoteId: MOCK_STORAGE_NOTE_ID,
  canUpgrade: false,
  ...overrides,
});

const MOCK_GRID_PROPS: TMediaGridProps = {
  listing: MOCK_LISTING,
  listQuery: MOCK_LIST_QUERY,
  basePath: MOCK_MEDIA_BASE_PATH,
  upload: mockUpload(),
};

const setup = customRender(MediaGrid, MOCK_GRID_PROPS);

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

    it.each(MOCK_TILES)(
      'links $filename to its details',
      ({ id, filename }) => {
        const tileLink = screen.getByRole('link', { name: filename });

        expect(tileLink).toHaveAttribute(
          'href',
          mediaListHref(MOCK_MEDIA_BASE_PATH, {
            ...MOCK_LIST_QUERY,
            image: id,
          }),
        );
      },
    );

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

      fireEvent.drop(grid, { dataTransfer: { ...MOCK_FILES_DRAG, files } });

      expect(upload.onFiles).toHaveBeenCalledWith(files);
    });

    it('says to drop while files are dragged over the grid', () => {
      const grid = screen.getByRole('list');

      fireEvent.dragEnter(grid, { dataTransfer: MOCK_FILES_DRAG });
      const dropTile = screen.getByRole('button', {
        name: new RegExp(t('dropToUpload')),
      });

      expect(dropTile).toBeVisible();
    });
  });

  describe('navigating the list', () => {
    let push: ReturnType<typeof mockLocaleRouterPush>;
    let view: RenderResult;

    beforeEach(() => {
      push = mockLocaleRouterPush();
      view = setup();
    });

    describe('after a search is submitted', () => {
      let searchBox: HTMLElement;

      beforeEach(async () => {
        searchBox = screen.getByRole('searchbox', { name: t('searchLabel') });
        await user.type(searchBox, `${MOCK_MEDIA_SEARCH}{Enter}`);
      });

      it('searches from the first page', () => {
        expect(push).toHaveBeenCalledWith(
          mediaListHref(MOCK_MEDIA_BASE_PATH, {
            ...MOCK_LIST_QUERY,
            search: MOCK_MEDIA_SEARCH,
          }),
        );
      });

      it('keeps the search box focused and typing once the results arrive', async () => {
        view.rerender(
          <MediaGrid
            {...MOCK_GRID_PROPS}
            listQuery={{ ...MOCK_LIST_QUERY, search: MOCK_MEDIA_SEARCH }}
          />,
        );
        await user.keyboard(MOCK_MEDIA_SEARCH);

        expect(searchBox).toHaveFocus();
        expect(searchBox).toHaveValue(
          `${MOCK_MEDIA_SEARCH}${MOCK_MEDIA_SEARCH}`,
        );
      });
    });

    it('sorts by the chosen order', async () => {
      const sortSelect = screen.getByRole('combobox', { name: t('sortLabel') });

      await user.click(sortSelect);
      const largestOption = await screen.findByRole('option', {
        name: t(`sorts.${MEDIA_SORT.LARGEST}`),
      });
      await user.click(largestOption);

      expect(push).toHaveBeenCalledWith(
        mediaListHref(MOCK_MEDIA_BASE_PATH, {
          ...MOCK_LIST_QUERY,
          sort: MEDIA_SORT.LARGEST,
        }),
      );
    });
  });

  it('goes back to the first page when Show changes', async () => {
    const push = mockLocaleRouterPush();
    setup({ listQuery: { ...MOCK_LIST_QUERY, page: 2 } });
    const showSelect = screen.getByRole('combobox', {
      name: t('usageLabel'),
    });

    await user.click(showSelect);
    const notUsedOption = await screen.findByRole('option', {
      name: t(`usages.${MEDIA_USAGE.UNUSED}`),
    });
    await user.click(notUsedOption);

    expect(push).toHaveBeenCalledWith(
      mediaListHref(MOCK_MEDIA_BASE_PATH, {
        ...MOCK_LIST_QUERY,
        usage: MEDIA_USAGE.UNUSED,
        page: 1,
      }),
    );
  });

  it('marks only the images nothing uses as not used', () => {
    setup({
      listing: { ...MOCK_LISTING, tiles: [MOCK_OPEN_TILE!, MOCK_UNUSED_TILE] },
    });

    const [usedLink, unusedLink] = screen.getAllByRole('link');
    const unusedBadge = within(unusedLink!).getByText(t('notUsed'));
    const usedBadge = within(usedLink!).queryByText(t('notUsed'));

    expect(unusedBadge).toBeVisible();
    expect(usedBadge).not.toBeInTheDocument();
  });

  it('marks only the open image as current', () => {
    setup({ listQuery: { ...MOCK_LIST_QUERY, image: MOCK_OPEN_TILE!.id } });

    const openLink = screen.getByRole('link', {
      name: MOCK_OPEN_TILE!.filename,
    });
    const closedLink = screen.getByRole('link', {
      name: MOCK_CLOSED_TILE!.filename,
    });

    expect(openLink).toHaveAttribute(ARIA_ATTRIBUTE.CURRENT, String(true));
    expect(closedLink).not.toHaveAttribute(ARIA_ATTRIBUTE.CURRENT);
  });

  it('shows a file in flight with its progress', () => {
    setup({
      upload: mockUpload({
        uploads: [mockUploadItem({ progress: MOCK_PROGRESS_PERCENT })],
      }),
    });

    const progressText = screen.getByText(
      t('uploading', { percent: MOCK_PROGRESS_PERCENT }),
    );
    const meter = screen.getByRole('meter', { name: MOCK_MEDIA_FILENAME });

    expect(progressText).toBeVisible();
    expect(meter).toBeVisible();
  });

  it('shows a refused file’s reason until it is dismissed', async () => {
    const upload = mockUpload({
      uploads: [
        mockUploadItem({
          phase: MEDIA_UPLOAD_PHASE.REFUSED,
          refusal: MOCK_REFUSAL,
        }),
      ],
    });
    setup({ upload });

    const [reason] = screen.getAllByText(MOCK_REFUSAL);
    const dismissButton = screen.getByRole('button', { name: t('dismiss') });
    await user.click(dismissButton);

    expect(reason).toBeVisible();
    expect(upload.onDismiss).toHaveBeenCalledWith(MOCK_MEDIA_FILENAME);
  });

  describe('when storage is full', () => {
    let upload: TMediaGridUpload;

    beforeEach(() => {
      upload = mockUpload({ isStorageFull: true });
      setup({ upload });
    });

    it('says so on the drop tile, which stays focusable but opens nothing', async () => {
      const dropTile = screen.getByRole('button', {
        name: new RegExp(t('storageFullTitle')),
      });

      await user.click(dropTile);

      expect(dropTile).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(dropTile).toHaveAttribute(
        ARIA_ATTRIBUTE.DESCRIBEDBY,
        MOCK_STORAGE_NOTE_ID,
      );
      expect(upload.onChoose).not.toHaveBeenCalled();
    });
  });

  describe('a file refused for storage', () => {
    const storageRefused = mockUploadItem({
      phase: MEDIA_UPLOAD_PHASE.REFUSED,
      refusal: MOCK_REFUSAL,
      refusalReason: UPLOAD_REFUSAL.STORAGE_FULL,
    });

    it('offers the owner the plans', () => {
      setup({
        upload: mockUpload({ uploads: [storageRefused], canUpgrade: true }),
      });

      const seePlans = screen.getByRole('link', { name: SEE_PLANS });

      expect(seePlans).toBeVisible();
    });

    it.each([
      {
        scenario: 'to whoever cannot upgrade',
        upload: () => mockUpload({ uploads: [storageRefused] }),
      },
      {
        scenario: 'for a file refused for another reason',
        upload: () =>
          mockUpload({
            uploads: [
              {
                ...storageRefused,
                refusalReason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
              },
            ],
            canUpgrade: true,
          }),
      },
    ])('offers no plans $scenario', ({ upload }) => {
      setup({ upload: upload() });

      const seePlans = screen.queryByRole('link', { name: SEE_PLANS });

      expect(seePlans).not.toBeInTheDocument();
    });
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

  it('announces only the upload that settled last', () => {
    const other = mockUploadItem({
      id: MOCK_OTHER_FILENAME,
      name: MOCK_OTHER_FILENAME,
    });
    const view = setup({
      upload: mockUpload({
        uploads: [
          { ...other, phase: MEDIA_UPLOAD_PHASE.DONE },
          mockUploadItem(),
        ],
      }),
    });

    view.rerender(
      <MediaGrid
        {...MOCK_GRID_PROPS}
        upload={mockUpload({
          uploads: [
            { ...other, phase: MEDIA_UPLOAD_PHASE.DONE },
            mockUploadItem({ phase: MEDIA_UPLOAD_PHASE.DONE }),
          ],
        })}
      />,
    );
    const latest = screen.getByText(
      t('uploaded', { filename: MOCK_MEDIA_FILENAME }),
    );
    const earlier = screen.queryByText(
      t('uploaded', { filename: MOCK_OTHER_FILENAME }),
    );

    expect(latest).toBeInTheDocument();
    expect(earlier).not.toBeInTheDocument();
  });

  it('says the library is empty and keeps the drop tile', () => {
    setup({ listing: { ...MOCK_EMPTY_LISTING, isLibraryEmpty: true } });

    const emptyTitle = screen.getByText(t('emptyTitle'));
    const emptyDescription = screen.getByText(t('emptyDescription'));
    const dropTile = screen.getByRole('button', { name: DROP_TILE_NAME });

    expect(emptyTitle).toBeVisible();
    expect(emptyDescription).toBeVisible();
    expect(dropTile).toBeVisible();
  });

  it('says when no image matches the search', () => {
    setup({
      listing: MOCK_EMPTY_LISTING,
      listQuery: { ...MOCK_LIST_QUERY, search: MOCK_MEDIA_SEARCH },
    });

    const noMatches = screen.getByText(
      t('noMatches', { search: MOCK_MEDIA_SEARCH }),
    );

    expect(noMatches).toBeVisible();
  });

  it.each([
    { usage: MEDIA_USAGE.UNUSED, note: t('allInUse') },
    { usage: MEDIA_USAGE.USED, note: t('noneInUse') },
  ])(
    'says so when $usage finds none in a library with images',
    ({ usage, note }) => {
      setup({
        listing: MOCK_EMPTY_LISTING,
        listQuery: { ...MOCK_LIST_QUERY, usage },
      });

      const filteredNote = screen.getByText(note);
      const emptyTitle = screen.queryByText(t('emptyTitle'));

      expect(filteredNote).toBeVisible();
      expect(emptyTitle).not.toBeInTheDocument();
    },
  );

  it('says the library is empty under any usage once it holds no image', () => {
    setup({
      listing: { ...MOCK_EMPTY_LISTING, isLibraryEmpty: true },
      listQuery: { ...MOCK_LIST_QUERY, usage: MEDIA_USAGE.UNUSED },
    });

    const emptyTitle = screen.getByText(t('emptyTitle'));
    const allInUse = screen.queryByText(t('allInUse'));

    expect(emptyTitle).toBeVisible();
    expect(allInUse).not.toBeInTheDocument();
  });

  it('offers no upload when none is allowed', () => {
    setup({ upload: undefined });

    const dropTile = screen.queryByRole('button', { name: DROP_TILE_NAME });

    expect(dropTile).not.toBeInTheDocument();
  });

  it('pages through a long library', () => {
    const total = MEDIA_PAGE_SIZE + 1;
    setup({ listing: { ...MOCK_LISTING, total, totalPages: 2 } });

    const showing = screen.getByText(
      t('showing', { from: 1, to: MOCK_TILES.length, count: total }),
    );
    const pagination = screen.getByRole('navigation');

    expect(showing).toBeVisible();
    expect(pagination).toBeVisible();
  });
});
