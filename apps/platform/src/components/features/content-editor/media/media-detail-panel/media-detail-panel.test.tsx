import { uploadMediaFile } from '@platform/components/features/content-editor/media/upload-media-file';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_STATE,
} from '@platform/constants/content-draft-save';
import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import { FOCAL_POINT_CENTRE } from '@platform/constants/focal-point';
import {
  MEDIA_ASSET_REFUSAL,
  MEDIA_REPLACE_INPUT_TEST_ID,
  MEDIA_REPLACE_STATUS_TEST_ID,
  MEDIA_TRASH_REFUSAL,
} from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE, UPLOAD_REFUSAL } from '@platform/constants/upload';
import { moveAssetToTrashAction } from '@platform/server/content/media/move-asset-to-trash-action';
import { updateAssetAltTextAction } from '@platform/server/content/media/update-asset-alt-text-action';
import { updateAssetFocalPointAction } from '@platform/server/content/media/update-asset-focal-point-action';
import {
  act,
  customRender,
  screen,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  MOCK_MEDIA_ALT_TEXT,
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_TOO_LONG_ALT_TEXT,
  MOCK_MEDIA_UPLOADER_NAME,
  mockMediaImageDetails,
} from '@platform/testing/media/fixtures';
import { mockMediaUploadLimits } from '@platform/testing/media/storage';
import { mockMediaImageUse } from '@platform/testing/media/use-fixtures';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { formatDate } from '@platform/utils/format-date/format-date';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { MOCK_DOCUMENT_ASSET_MEDIA_TYPE } from '@shinefold/db/testing/content-assets/fixtures';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MediaDetailPanel } from './media-detail-panel';

vi.mock('@platform/i18n/navigation');
vi.mock(
  '@platform/components/features/content-editor/media/upload-media-file',
  () => ({ uploadMediaFile: vi.fn() }),
);
vi.mock('@platform/server/content/media/move-asset-to-trash-action', () => ({
  moveAssetToTrashAction: vi.fn(),
}));
vi.mock(
  '@platform/server/content/media/update-asset-focal-point-action',
  () => ({
    updateAssetFocalPointAction: vi.fn(),
  }),
);
vi.mock('@platform/server/content/media/update-asset-alt-text-action', () => ({
  updateAssetAltTextAction: vi.fn(),
}));

const t = makeEnTranslator('contentEditor.media');
const tFocalPoint = makeEnTranslator('contentEditor.focalPoint');
const tSaveStatus = makeEnTranslator('contentEditor.saveStatus');
const tTrash = makeEnTranslator('contentEditor.trash');
const tUploadErrors = makeEnTranslator('uploadErrors');
const tAltText = makeEnTranslator('contentEditor.altText');
const tLanguage = makeEnTranslator('languageNames');
const MOCK_IMAGE = mockMediaImageDetails({ focalX: 0.2, focalY: 0.4 });
const MOCK_SIZE = formatByteSize(MOCK_IMAGE.sizeBytes, LOCALE_ISO_CODES.EN);
const MOCK_DATE = formatDate(MOCK_IMAGE.createdAt, LOCALE_ISO_CODES.EN);
const MOCK_LINKED_USE = mockMediaImageUse();
const MOCK_UNLINKED_USE = mockMediaImageUse({ href: undefined });
const DELETE = tTrash('deleteButton');
const REPLACE = t('replace');
const MOCK_REPLACE_PERCENT = 40;
const MOCK_MOVED_POINT = { x: 0.21, y: 0.4 };
const IMAGE_POINT_TEXT = tFocalPoint('valueText', { x: 20, y: 40 });
const MOCK_SAVE_TIME = new Date(
  new Date(createMockFaker(8451).date.recent()).setSeconds(0, 0),
);
const SAVED_AT_TIME = new Intl.DateTimeFormat(
  LOCALE_ISO_CODES.EN,
  HOUR_MINUTE,
).format(MOCK_SAVE_TIME);
const { ARROW_RIGHT, HOME } = USER_EVENT_KEY;
const { EN, NL } = LOCALE_ISO_CODES;
const ENGLISH = tLanguage(EN);
const DUTCH = tLanguage(NL);
const MOCK_DUTCH_ALT_TEXT = createMockFaker(8452).lorem.sentence();

const setup = customRender(MediaDetailPanel, {
  tenantId: MOCK_TENANT_ID,
  image: MOCK_IMAGE,
  uses: [],
  uploadLimits: mockMediaUploadLimits(),
  isArchived: false,
  gridHref: MOCK_MEDIA_BASE_PATH,
  languages: { defaultLanguage: EN, liveLanguages: [EN] },
});

const theStatus = () => screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
const thePoint = () =>
  screen.getByRole('slider', { name: tFocalPoint('label') });
const theRetry = () =>
  screen.getByRole('button', { name: tSaveStatus('retry') });
const theLanguage = (language: string) =>
  screen.getByRole('button', {
    name: tAltText('editLanguage', { language }),
  });
const theAltText = (language = ENGLISH) =>
  screen.getByRole('textbox', {
    name: tAltText('labelInLanguage', { language }),
  });
const waitFor = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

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

  describe('when the focal point moves', () => {
    let user: UserEvent;

    const moveThePoint = async () => {
      thePoint().focus();
      await user.keyboard(ARROW_RIGHT);
    };

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      vi.mocked(updateAssetFocalPointAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
      setup();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('starts from the image’s own point', () => {
      expect(thePoint()).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUETEXT,
        IMAGE_POINT_TEXT,
      );
    });

    describe('a second after it stops', () => {
      beforeEach(async () => {
        await moveThePoint();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      });

      it('saves the point once', () => {
        expect(updateAssetFocalPointAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          MOCK_MOVED_POINT,
        );
      });

      it('says when it saved', () => {
        expect(theStatus()).toHaveTextContent(
          tSaveStatus('savedChanges', { time: SAVED_AT_TIME }),
        );
      });
    });

    it('never saves while the point keeps moving', async () => {
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS / 2);
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS / 2);

      expect(updateAssetFocalPointAction).not.toHaveBeenCalled();
    });

    it('sends a move made during a save once that save returns', async () => {
      const { promise, resolve } = Promise.withResolvers<{
        outcome: typeof ACTION_OUTCOME.SUCCESS;
      }>();
      vi.mocked(updateAssetFocalPointAction).mockReturnValueOnce(promise);
      await moveThePoint();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

      expect(theStatus()).toHaveTextContent(
        tSaveStatus(CONTENT_DRAFT_SAVE_STATE.SAVING),
      );

      await user.keyboard(HOME);
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      await act(async () => resolve({ outcome: ACTION_OUTCOME.SUCCESS }));

      expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
      expect(updateAssetFocalPointAction).toHaveBeenLastCalledWith(
        MOCK_TENANT_ID,
        MOCK_IMAGE.id,
        FOCAL_POINT_CENTRE,
      );
    });

    describe('and the save fails', () => {
      beforeEach(async () => {
        vi.mocked(updateAssetFocalPointAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
        });
        await moveThePoint();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      });

      it('says it couldn’t save and offers Retry', () => {
        expect(theStatus()).toHaveTextContent(
          tSaveStatus(CONTENT_DRAFT_SAVE_STATE.FAILED),
        );
        expect(theRetry()).toBeVisible();
      });

      it('retries by itself', async () => {
        await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

        expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
        expect(updateAssetFocalPointAction).toHaveBeenLastCalledWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          MOCK_MOVED_POINT,
        );
      });

      it('saves again on Retry', async () => {
        await user.click(theRetry());

        expect(updateAssetFocalPointAction).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('when the save is refused', () => {
    let user: UserEvent;

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      vi.mocked(updateAssetFocalPointAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
      });
      setup();
      thePoint().focus();
      await user.keyboard(ARROW_RIGHT);
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('says it couldn’t save and never retries by itself', async () => {
      await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

      expect(theStatus()).toHaveTextContent(
        tSaveStatus(CONTENT_DRAFT_SAVE_STATE.FAILED),
      );
      expect(updateAssetFocalPointAction).toHaveBeenCalledOnce();
    });
  });

  describe('on a read-only site', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
      setup({ isArchived: true });
    });

    it('offers no Replace or Delete', () => {
      const replaceButton = screen.queryByRole('button', { name: REPLACE });
      const deleteButton = screen.queryByRole('button', { name: DELETE });

      expect(replaceButton).not.toBeInTheDocument();
      expect(deleteButton).not.toBeInTheDocument();
    });

    it('keeps the point where it is', async () => {
      thePoint().focus();

      await user.keyboard(ARROW_RIGHT);

      expect(thePoint()).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUETEXT,
        IMAGE_POINT_TEXT,
      );
    });
  });

  describe('Alt text', () => {
    let user: UserEvent;

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      vi.mocked(updateAssetAltTextAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    describe('on a one-language site', () => {
      let input: HTMLElement;

      beforeEach(() => {
        setup();
        input = screen.getByRole('textbox', { name: tAltText('label') });
      });

      it('is plain alt text, with no language choice', () => {
        const languageChoice = screen.queryByRole('button', {
          name: tAltText('editLanguage', { language: ENGLISH }),
        });

        expect(input).toHaveAccessibleDescription(tAltText('hint'));
        expect(languageChoice).not.toBeInTheDocument();
      });

      it('saves what was typed once the field is left, with the save status', async () => {
        await user.type(input, MOCK_MEDIA_ALT_TEXT);
        expect(updateAssetAltTextAction).not.toHaveBeenCalled();
        await user.tab();

        expect(updateAssetAltTextAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          { [EN]: MOCK_MEDIA_ALT_TEXT },
        );
        expect(theStatus()).toHaveTextContent(
          tSaveStatus('savedChanges', { time: SAVED_AT_TIME }),
        );
      });

      it('says text over the limit is too long, and does not save it', async () => {
        await user.click(input);
        await user.paste(MOCK_MEDIA_TOO_LONG_ALT_TEXT);
        await user.tab();
        const tooLong = screen.getByText(tAltText('tooLong'));

        expect(tooLong).toBeVisible();
        expect(updateAssetAltTextAction).not.toHaveBeenCalled();
      });
    });

    describe('on a site with English and Dutch live', () => {
      let dutch: HTMLElement;

      beforeEach(() => {
        setup({
          image: { ...MOCK_IMAGE, altText: { [EN]: MOCK_MEDIA_ALT_TEXT } },
          languages: { defaultLanguage: EN, liveLanguages: [EN, NL] },
        });
        dutch = theLanguage(DUTCH);
      });

      it('shows the English text and says Dutch is not translated yet', () => {
        expect(theAltText()).toHaveValue(MOCK_MEDIA_ALT_TEXT);
        expect(theLanguage(ENGLISH)).toBePressed();
        expect(theLanguage(ENGLISH)).toHaveAccessibleDescription(
          tAltText.markup('translated', {
            language: ENGLISH,
            text: MOCK_MEDIA_ALT_TEXT,
            preview: (chunks: string) => chunks,
          }),
        );
        expect(dutch).toHaveAccessibleDescription(
          tAltText('notTranslated', { language: DUTCH }),
        );
      });

      describe('after choosing Dutch', () => {
        beforeEach(async () => {
          await user.click(dutch);
        });

        it('edits Dutch, keeping focus on its choice', () => {
          expect(theAltText(DUTCH)).toHaveValue('');
          expect(dutch).toBePressed();
          expect(dutch).toHaveFocus();
        });

        it('saves both languages once Dutch is filled', async () => {
          await user.type(theAltText(DUTCH), MOCK_DUTCH_ALT_TEXT);
          await user.tab();

          expect(updateAssetAltTextAction).toHaveBeenCalledExactlyOnceWith(
            MOCK_TENANT_ID,
            MOCK_IMAGE.id,
            { [EN]: MOCK_MEDIA_ALT_TEXT, [NL]: MOCK_DUTCH_ALT_TEXT },
          );
        });
      });

      it('saves Dutch while English is too long, and keeps naming English', async () => {
        await user.clear(theAltText());
        await user.paste(MOCK_MEDIA_TOO_LONG_ALT_TEXT);
        await user.click(dutch);
        await user.type(theAltText(DUTCH), MOCK_DUTCH_ALT_TEXT);
        await user.tab();
        const problem = screen.getByText(
          tAltText('tooLongInLanguage', { language: ENGLISH }),
        );

        expect(problem).toBeVisible();
        expect(updateAssetAltTextAction).toHaveBeenLastCalledWith(
          MOCK_TENANT_ID,
          MOCK_IMAGE.id,
          { [EN]: MOCK_MEDIA_ALT_TEXT, [NL]: MOCK_DUTCH_ALT_TEXT },
        );
      });

      it('saves nothing when the field is left unchanged', async () => {
        await user.click(theAltText());
        await user.tab();

        expect(updateAssetAltTextAction).not.toHaveBeenCalled();
      });
    });

    it('is read-only on an archived site', () => {
      setup({ isArchived: true });

      const input = screen.getByRole('textbox', { name: tAltText('label') });

      expect(input).toHaveAttribute('readonly');
    });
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

    it('cannot be pressed while the uses could not be loaded, and says to reload', async () => {
      setup({ uses: undefined });

      const deleteButton = screen.getByRole('button', { name: DELETE });
      await user.click(deleteButton);
      const dialog = screen.queryByRole('alertdialog');

      expect(deleteButton).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      expect(deleteButton).toHaveAccessibleDescription(t('usesUnavailable'));
      expect(dialog).not.toBeInTheDocument();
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
  describe('Replace', () => {
    let user: UserEvent;
    let refresh: ReturnType<typeof mockLocaleRouter>['refresh'];

    const chooseFile = (type: string = IMAGE_CONTENT_TYPE.PNG) => {
      const input = screen.getByTestId(MEDIA_REPLACE_INPUT_TEST_ID);
      return user.upload(
        input,
        new File([new Uint8Array(1)], MOCK_IMAGE.filename, { type }),
      );
    };

    beforeEach(() => {
      user = userEvent.setup({ applyAccept: false });
      refresh = mockLocaleRouter().refresh;
      setup();
    });

    describe('while the file uploads', () => {
      beforeEach(async () => {
        vi.mocked(uploadMediaFile).mockImplementation(({ onProgress }) => {
          onProgress(MOCK_REPLACE_PERCENT);
          return new Promise(() => {});
        });
        await chooseFile();
      });

      it('shows its progress on a meter named after the image', () => {
        const progress = screen.getByText(
          t('uploading', { percent: MOCK_REPLACE_PERCENT }),
        );
        const meter = screen.getByRole('meter', { name: MOCK_IMAGE.filename });

        expect(progress).toBeVisible();
        expect(meter).toBeVisible();
      });

      it('announces the upload once, without its percent', () => {
        const status = screen.getByTestId(MEDIA_REPLACE_STATUS_TEST_ID);

        expect(status).toHaveRole(ARIA_ROLE.STATUS);
        expect(status).toHaveTextContent(t('uploadingStatus'));
      });

      it('keeps the image in place', () => {
        expect(thePoint()).toBeInTheDocument();
      });

      it('holds Replace, and Delete with the reason', () => {
        const replaceButton = screen.getByRole('button', { name: REPLACE });
        const deleteButton = screen.getByRole('button', { name: DELETE });

        expect(replaceButton).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
        expect(deleteButton).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
        expect(deleteButton).toHaveAccessibleDescription(
          t('replaceInProgress'),
        );
      });

      it('uploads it as the image’s new file', () => {
        expect(uploadMediaFile).toHaveBeenCalledWith(
          expect.objectContaining({
            tenantId: MOCK_TENANT_ID,
            replacedAssetId: MOCK_IMAGE.id,
          }),
        );
      });
    });

    it('announces processing once the file is up', async () => {
      vi.mocked(uploadMediaFile).mockImplementation(({ onProcessing }) => {
        onProcessing();
        return new Promise(() => {});
      });

      await chooseFile();
      const status = screen.getByTestId(MEDIA_REPLACE_STATUS_TEST_ID);

      expect(status).toHaveTextContent(t('processingUpload'));
    });

    it('says the image was replaced and shows the new file', async () => {
      vi.mocked(uploadMediaFile).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SUCCESS,
        asset: { id: MOCK_IMAGE.id, url: MOCK_IMAGE.url },
      });

      await chooseFile();
      const toast = await screen.findByText(t('replaced'));

      expect(toast).toBeVisible();
      expect(refresh).toHaveBeenCalledOnce();
    });

    it('shows a refusal in the panel and keeps the image', async () => {
      vi.mocked(uploadMediaFile).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.STORAGE_FULL,
      });

      await chooseFile();
      const alert = await screen.findByRole('alert');

      expect(alert).toHaveTextContent(tUploadErrors('storageFull'));
      expect(thePoint()).toBeVisible();
      expect(refresh).not.toHaveBeenCalled();
    });

    it('refuses a file it cannot take before uploading it', async () => {
      await chooseFile(MOCK_DOCUMENT_ASSET_MEDIA_TYPE);
      const alert = await screen.findByRole('alert');

      expect(alert).toHaveTextContent(tUploadErrors('mediaTypeUnsupported'));
      expect(uploadMediaFile).not.toHaveBeenCalled();
    });

    it('says the replace failed when the upload fails', async () => {
      vi.mocked(uploadMediaFile).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });

      await chooseFile();
      const toast = await screen.findByText(t('replaceFailed'));

      expect(toast).toBeVisible();
      expect(thePoint()).toBeVisible();
    });
  });
});
