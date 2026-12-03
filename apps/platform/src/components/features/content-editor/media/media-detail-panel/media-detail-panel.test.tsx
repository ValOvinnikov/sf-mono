import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MEDIA_TRASH_REFUSAL } from '@platform/constants/media';
import { moveAssetToTrashAction } from '@platform/server/content/media/move-asset-to-trash-action';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_UPLOADER_NAME,
  mockMediaImageDetails,
} from '@platform/testing/media/fixtures';
import { mockMediaImageUse } from '@platform/testing/media/use-fixtures';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MediaDetailPanel } from './media-detail-panel';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/media/move-asset-to-trash-action', () => ({
  moveAssetToTrashAction: vi.fn(),
}));

const t = makeEnTranslator('contentEditor.media');
const tTrash = makeEnTranslator('contentEditor.trash');
const MOCK_IMAGE = mockMediaImageDetails();
const MOCK_SIZE = formatByteSize(MOCK_IMAGE.sizeBytes, LOCALE_ISO_CODES.EN);
const MOCK_DATE = formatDate(MOCK_IMAGE.createdAt, LOCALE_ISO_CODES.EN);
const MOCK_LINKED_USE = mockMediaImageUse();
const MOCK_UNLINKED_USE = mockMediaImageUse({ href: undefined });
const DELETE = tTrash('deleteButton');

const setup = customRender(MediaDetailPanel, {
  tenantId: MOCK_TENANT_ID,
  image: MOCK_IMAGE,
  uses: [],
  isArchived: false,
  gridHref: MOCK_MEDIA_BASE_PATH,
});

describe(`<${MediaDetailPanel.name}/>`, () => {
  describe('for a raster image with a known uploader', () => {
    beforeEach(() => {
      setup();
    });

    it('is the image’s details, titled by its filename', () => {
      const panel = screen.getByRole('complementary', {
        name: t('detailsLabel'),
      });
      const heading = screen.getByRole('heading', {
        name: MOCK_IMAGE.filename,
      });

      expect(panel).toHaveTextContent(MOCK_IMAGE.filename);
      expect(heading).toBeVisible();
    });

    it('gives the image’s dimensions with its size', () => {
      const dimensions = screen.getByText(
        t('dimensions', { ...MOCK_IMAGE.dimensions, size: MOCK_SIZE }),
      );

      expect(dimensions).toBeVisible();
    });

    it('says when and by whom the image was uploaded', () => {
      const uploaded = screen.getByText(
        t('uploadedBy', { date: MOCK_DATE, name: MOCK_MEDIA_UPLOADER_NAME }),
      );

      expect(uploaded).toBeVisible();
    });
  });

  it('gives an SVG’s size alone', () => {
    setup({ image: { ...MOCK_IMAGE, isSvg: true } });

    const size = screen.getByText(t('svgSize', { size: MOCK_SIZE }));

    expect(size).toBeVisible();
  });

  it('gives the date alone when the uploader is unknown', () => {
    setup({ image: { ...MOCK_IMAGE, createdByName: undefined } });

    const date = screen.getByText(MOCK_DATE);

    expect(date).toBeVisible();
  });

  describe('Used on', () => {
    it('lists each use, linking those with an editor, in the locale’s list format', () => {
      setup({ uses: [MOCK_LINKED_USE, MOCK_UNLINKED_USE] });

      const usedOn = screen.getAllByRole('definition').at(-1);
      const link = screen.getByRole('link', { name: MOCK_LINKED_USE.title });
      const unlinked = screen.queryByRole('link', {
        name: MOCK_UNLINKED_USE.title,
      });

      expect(usedOn).toHaveTextContent(
        `${MOCK_LINKED_USE.title} and ${MOCK_UNLINKED_USE.title}`,
      );
      expect(link).toHaveAttribute('href', MOCK_LINKED_USE.href);
      expect(unlinked).not.toBeInTheDocument();
    });

    it('says an unused image is not used yet', () => {
      setup();

      const notUsed = screen.getByText(t('notUsedYet'));

      expect(notUsed).toBeVisible();
    });

    it('is left out when the uses could not be loaded', () => {
      setup({ uses: undefined });

      const usedOn = screen.queryByText(t('usedOn'));

      expect(usedOn).not.toBeInTheDocument();
    });
  });

  describe('Delete', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
    });

    it('cannot be pressed while the image is in use, and says how many pages use it', async () => {
      setup({ uses: [MOCK_LINKED_USE, MOCK_UNLINKED_USE] });

      const deleteButton = screen.getByRole('button', { name: DELETE });
      await user.click(deleteButton);
      const dialog = screen.queryByRole('alertdialog');

      expect(deleteButton).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      expect(deleteButton).toHaveAccessibleDescription(
        t('inUse', { count: 2 }),
      );
      expect(dialog).not.toBeInTheDocument();
    });

    it('is not offered on an archived site', () => {
      setup({ isArchived: true });

      const deleteButton = screen.queryByRole('button', { name: DELETE });

      expect(deleteButton).not.toBeInTheDocument();
    });

    describe('for an unused image', () => {
      let push: ReturnType<typeof mockLocaleRouter>['push'];

      beforeEach(async () => {
        push = mockLocaleRouter().push;
        setup();
        const deleteButton = screen.getByRole('button', { name: DELETE });
        await user.click(deleteButton);
      });

      const confirmDelete = async () => {
        const dialog = await screen.findByRole('alertdialog');
        const confirm = within(dialog).getByRole('button', { name: DELETE });
        await user.click(confirm);
      };

      it('asks first, naming the file', async () => {
        const dialog = await screen.findByRole('alertdialog', {
          name: t('deleteTitle', { filename: MOCK_IMAGE.filename }),
        });

        expect(dialog).toHaveAccessibleDescription(tTrash('restorable'));
        expect(moveAssetToTrashAction).not.toHaveBeenCalled();
      });

      it('moves it to the trash and returns to the grid', async () => {
        vi.mocked(moveAssetToTrashAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.SUCCESS,
        });

        await confirmDelete();
        const toast = await screen.findByText(tTrash('moved'));

        expect(moveAssetToTrashAction).toHaveBeenCalledWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
        );
        expect(toast).toBeVisible();
        expect(push).toHaveBeenCalledWith(MOCK_MEDIA_BASE_PATH);
      });

      it('says how many pages use it when it came into use meanwhile', async () => {
        vi.mocked(moveAssetToTrashAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.REFUSED,
          reason: MEDIA_TRASH_REFUSAL.IN_USE,
          values: { count: 1 },
        });

        await confirmDelete();
        const toast = await screen.findByText(t('inUse', { count: 1 }));

        expect(toast).toBeVisible();
        expect(push).not.toHaveBeenCalled();
      });

      it('says the delete failed when the server could not move it', async () => {
        vi.mocked(moveAssetToTrashAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
        });

        await confirmDelete();
        const toast = await screen.findByText(tTrash('deleteFailed'));

        expect(toast).toBeVisible();
        expect(push).not.toHaveBeenCalled();
      });
    });
  });
});
