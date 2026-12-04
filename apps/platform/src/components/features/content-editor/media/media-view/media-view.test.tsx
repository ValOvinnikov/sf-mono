import { useMediaUpload } from '@platform/components/features/content-editor/media/use-media-upload';
import { MEDIA_UPLOAD_INPUT_TEST_ID } from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import messages from '@platform/i18n/messages/en.json';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_FILENAME,
  MOCK_MEDIA_SEARCH,
  mockMediaLibrary,
  mockMediaListQuery,
  mockMediaGridTile,
} from '@platform/testing/media/fixtures';
import {
  MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  mockMediaStorage,
  mockMediaUploadLimits,
} from '@platform/testing/media/storage';
import { MOCK_ARCHIVED_AT } from '@platform/testing/tenants/fixtures';
import { mediaListHref } from '@platform/utils/media-list-query/media-list-query';
import { MEDIA_SORT } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MediaView } from './media-view';

vi.mock('@platform/i18n/navigation');
vi.mock(
  '@platform/components/features/content-editor/media/use-media-upload',
  () => ({ useMediaUpload: vi.fn() }),
);

const t = makeEnTranslator('contentEditor.media');
const MOCK_TILE = mockMediaGridTile();
const MOCK_LIST_QUERY = mockMediaListQuery({
  search: MOCK_MEDIA_SEARCH,
  sort: MEDIA_SORT.NAME,
  page: 2,
  image: MOCK_TILE.id,
});
const uploadFiles = vi.fn();

const MOCK_LIBRARY = mockMediaLibrary({
  tiles: [MOCK_TILE],
  uploadLimits: mockMediaUploadLimits({
    uploadLimitBytes: 1000,
    remainingBytes: 5000,
  }),
});

const setup = customRender(MediaView, {
  library: MOCK_LIBRARY,
  listQuery: MOCK_LIST_QUERY,
  basePath: MOCK_MEDIA_BASE_PATH,
  archivedAt: undefined,
  canUpgrade: false,
});

describe(`<${MediaView.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    vi.mocked(useMediaUpload).mockReturnValue({
      uploads: [],
      uploadFiles,
      dismiss: vi.fn(),
    });
  });

  describe('with no image open', () => {
    beforeEach(() => {
      setup();
    });

    it('titles the page Media and describes it', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: t('title'),
      });
      const description = screen.getByText(t('description'));

      expect(heading).toBeVisible();
      expect(description).toBeVisible();
    });

    it('heads the images with how many there are', () => {
      const heading = screen.getByRole('heading', {
        level: 2,
        name: t('imagesTitle'),
      });
      const count = screen.getByText(
        t('imageCount', { count: MOCK_LIBRARY.total }),
      );

      expect(heading).toBeVisible();
      expect(count).toBeVisible();
    });

    it('uploads the files chosen with Upload', async () => {
      const file = new File([''], MOCK_MEDIA_FILENAME, {
        type: IMAGE_CONTENT_TYPE.JPEG,
      });
      const uploadButton = screen.getByRole('button', { name: t('upload') });
      const fileInput = screen.getByTestId(MEDIA_UPLOAD_INPUT_TEST_ID);

      await user.click(uploadButton);
      await user.upload(fileInput, [file]);

      expect(uploadFiles).toHaveBeenCalledWith([file]);
    });

    it('offers no way back', () => {
      const backLink = screen.queryByRole('link', { name: t('backToMedia') });

      expect(backLink).not.toBeInTheDocument();
    });
  });

  it('keeps Upload focusable but blocked when storage is full, saying why', async () => {
    setup({
      library: {
        ...MOCK_LIBRARY,
        storage: mockMediaStorage({
          usedBytes: MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
        }),
      },
    });
    const uploadButton = screen.getByRole('button', { name: t('upload') });
    const fileInput = screen.getByTestId(MEDIA_UPLOAD_INPUT_TEST_ID);
    const click = vi.spyOn(fileInput, 'click');

    await user.click(uploadButton);

    expect(uploadButton).toHaveAccessibleDescription(t('storage.full'));
    expect(click).not.toHaveBeenCalled();
  });

  it('shows the archived notice and offers no upload on an archived site', () => {
    setup({
      archivedAt: MOCK_ARCHIVED_AT,
      library: { ...MOCK_LIBRARY, uploadLimits: undefined },
    });

    const notice = screen.getByText(messages.archivedTenantNotice.title);
    const uploadButton = screen.queryByRole('button', { name: t('upload') });
    const fileInput = screen.queryByTestId(MEDIA_UPLOAD_INPUT_TEST_ID);

    expect(notice).toBeVisible();
    expect(uploadButton).not.toBeInTheDocument();
    expect(fileInput).not.toBeInTheDocument();
  });

  it('shows the open image’s panel with a way back to the same list', () => {
    setup({ panel: <p>{MOCK_TILE.filename}</p> });

    const backLink = screen.getByRole('link', { name: t('backToMedia') });

    expect(backLink).toHaveAttribute(
      'href',
      mediaListHref(MOCK_MEDIA_BASE_PATH, {
        ...MOCK_LIST_QUERY,
        image: undefined,
      }),
    );
  });
});
