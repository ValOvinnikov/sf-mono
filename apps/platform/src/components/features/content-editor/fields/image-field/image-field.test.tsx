import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MEDIA_UPLOAD_INPUT_TEST_ID } from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import messages from '@platform/i18n/messages/en.json';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import { listMediaAction } from '@platform/server/content/media/list-media-action';
import { recordMediaUploadAction } from '@platform/server/content/media/record-media-upload-action';
import {
  MOCK_ARCHIVED_NOTICE_ID,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import { imageFieldOf } from '@platform/testing/content-editor/image-field-of';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { act, screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  MOCK_MEDIA_ALT_TEXT,
  MOCK_MEDIA_FILENAME,
  mockBlobUrl,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import {
  mockFieldImagesResult,
  mockMediaTileWithAltText,
  mockPickerListing,
} from '@platform/testing/media/picker-fixtures';
import { toAssetReference } from '@platform/utils/reference-value/reference-value';
import { ACTION_OUTCOME } from '@shinefold/config';
import { MEDIA_USAGE, PERSON_TYPE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { upload } from '@vercel/blob/client';

import { ImageField } from './image-field';

vi.mock('@platform/server/content/media/get-field-images-action');
vi.mock('@platform/server/content/media/list-media-action');
vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@vercel/blob/client', () => ({ upload: vi.fn() }));

const t = makeEnTranslator('contentEditor.imageField');
const tPicker = makeEnTranslator('contentEditor.mediaPicker');
const tMedia = makeEnTranslator('contentEditor.media');
const { image: IMAGE_COPY } = messages.contentModel.person.fields;
const ALT_LABEL = messages.contentModel.localizedImageWithAlt.fields.alt.label;
const FIELD = { field: IMAGE_COPY.label };
const PERSON_IMAGE = imageFieldOf(PERSON_TYPE);
const IMAGE_PATH = [PERSON_IMAGE.name];
const MOCK_TILE = mockMediaTileWithAltText();
const MOCK_UPLOADED_TILE = mockMediaTile({ filename: MOCK_MEDIA_FILENAME });

const MOCK_UPLOADED_URL = mockBlobUrl(MOCK_MEDIA_FILENAME);
const MOCK_RECORDED = {
  outcome: ACTION_OUTCOME.SUCCESS,
  asset: { id: MOCK_UPLOADED_TILE.id, url: MOCK_UPLOADED_URL },
} as const;

const uploadFile = () => {
  const fileInput = screen.getByTestId(MEDIA_UPLOAD_INPUT_TEST_ID);

  return user.upload(
    fileInput,
    new File([new Uint8Array(1)], MOCK_MEDIA_FILENAME, {
      type: IMAGE_CONTENT_TYPE.JPEG,
    }),
  );
};

const personWithImage = () =>
  mockPersonDocument({
    [PERSON_IMAGE.name]: {
      _type: 'localizedImageWithAlt',
      asset: toAssetReference(MOCK_TILE.id),
    },
  });

const answerImages = (images = [MOCK_TILE]) =>
  vi.mocked(getFieldImagesAction).mockResolvedValue(
    mockFieldImagesResult({
      images,
      askedIds: [MOCK_TILE.id, MOCK_UPLOADED_TILE.id],
    }),
  );

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  vi.mocked(upload).mockResolvedValue({
    url: MOCK_UPLOADED_URL,
    downloadUrl: MOCK_UPLOADED_URL,
    pathname: MOCK_MEDIA_FILENAME,
    contentType: IMAGE_CONTENT_TYPE.JPEG,
    contentDisposition: MOCK_MEDIA_FILENAME,
    etag: MOCK_MEDIA_FILENAME,
  });
  vi.mocked(listMediaAction).mockResolvedValue(mockPickerListing([MOCK_TILE]));
});

describe(`<${ImageField.name}/>`, () => {
  describe('with no image chosen', () => {
    beforeEach(() => {
      renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
        document: mockPersonDocument(),
      });
    });

    it('names the empty placeholder and offers Choose for the field', () => {
      const note = screen.getByRole('img', { name: t('noImage') });
      const choose = screen.getByRole('button', {
        name: t('chooseNamed', FIELD),
      });

      expect(note).toBeVisible();
      expect(choose).toBeVisible();
    });

    it('opens the picker with focus in its search while the list loads', async () => {
      vi.mocked(listMediaAction).mockReturnValueOnce(new Promise(() => {}));
      const choose = screen.getByRole('button', {
        name: t('chooseNamed', FIELD),
      });

      await user.click(choose);
      const picker = await screen.findByRole('dialog', {
        name: tPicker('title'),
      });
      const search = within(picker).getByRole('searchbox', {
        name: messages.contentEditor.media.searchLabel,
      });

      await waitFor(() => expect(search).toHaveFocus());
    });

    describe('in the picker', () => {
      let picker: HTMLElement;
      let tile: HTMLElement;

      beforeEach(async () => {
        vi.mocked(recordMediaUploadAction).mockResolvedValue(MOCK_RECORDED);
        const choose = screen.getByRole('button', {
          name: t('chooseNamed', FIELD),
        });
        await user.click(choose);
        picker = await screen.findByRole('dialog', { name: tPicker('title') });
        tile = await within(picker).findByRole('radio', {
          name: MOCK_TILE.filename,
        });
      });

      it('lists only the images nothing uses once Not used is shown', async () => {
        const show = within(picker).getByRole('combobox', {
          name: tMedia('usageLabel'),
        });

        await user.click(show);
        const notUsed = await screen.findByRole('option', {
          name: tMedia(`usages.${MEDIA_USAGE.UNUSED}`),
        });
        await user.click(notUsed);

        await waitFor(() =>
          expect(listMediaAction).toHaveBeenLastCalledWith(
            expect.objectContaining({ usage: MEDIA_USAGE.UNUSED, page: 1 }),
          ),
        );
      });

      it('fills the field and its alt text from the image chosen', async () => {
        const confirm = within(picker).getByRole('button', {
          name: tPicker('choose'),
        });

        expect(confirm).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));

        await user.click(tile);
        await user.click(confirm);
        const filename = screen.getByText(MOCK_TILE.filename);
        const altText = screen.getByRole('textbox', { name: ALT_LABEL });
        const replace = screen.getByRole('button', {
          name: t('replaceNamed', FIELD),
        });

        expect(filename).toBeVisible();
        expect(altText).toHaveValue(MOCK_MEDIA_ALT_TEXT);
        expect(replace).toBeVisible();
      });

      it('chooses a file uploaded there once it is recorded', async () => {
        answerImages([MOCK_UPLOADED_TILE]);

        await uploadFile();
        const replace = await screen.findByRole('button', {
          name: t('replaceNamed', FIELD),
        });
        const filename = screen.getByText(MOCK_MEDIA_FILENAME);

        expect(replace).toBeVisible();
        expect(filename).toBeVisible();
      });

      it('leaves the field alone when the picker is cancelled before the upload lands', async () => {
        const recording = Promise.withResolvers<typeof MOCK_RECORDED>();
        vi.mocked(recordMediaUploadAction).mockReturnValue(recording.promise);

        await uploadFile();
        const cancel = within(picker).getByRole('button', {
          name: tPicker('cancel'),
        });
        await user.click(cancel);
        await act(async () => recording.resolve(MOCK_RECORDED));
        const note = screen.getByRole('img', { name: t('noImage') });

        expect(note).toBeVisible();
        expect(getFieldImagesAction).not.toHaveBeenCalled();
      });

      it('says so when the uploaded file cannot be chosen', async () => {
        await uploadFile();
        const alert = await within(picker).findByText(
          tPicker('uploadNotChosen'),
        );

        expect(alert).toBeVisible();
      });

      it('chooses a tile on Enter', async () => {
        await user.click(tile);
        await user.keyboard(USER_EVENT_KEY.ENTER);
        const closedPicker = screen.queryByRole('dialog', {
          name: tPicker('title'),
        });
        const filename = screen.getByText(MOCK_TILE.filename);

        expect(closedPicker).not.toBeInTheDocument();
        expect(filename).toBeVisible();
      });
    });
  });

  it('says the image was deleted from Media, with Choose and Remove', async () => {
    answerImages([]);
    renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
      document: personWithImage(),
    });
    const note = await screen.findByText(t('deleted'));
    const choose = screen.getByRole('button', {
      name: t('chooseNamed', FIELD),
    });
    const remove = screen.getByRole('button', {
      name: t('removeNamed', FIELD),
    });

    expect(note).toBeVisible();
    expect(choose).toBeVisible();
    expect(remove).toBeVisible();
  });

  it('says when the image could not be loaded, and loads it on Retry', async () => {
    vi.mocked(getFieldImagesAction).mockResolvedValueOnce({ isLoaded: false });
    answerImages();
    renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
      document: personWithImage(),
    });
    const retry = await screen.findByRole('button', { name: t('retry') });
    await user.click(retry);
    const filename = await screen.findByText(MOCK_TILE.filename);

    expect(filename).toBeVisible();
  });

  it('shows the image without its controls on an archived site', async () => {
    answerImages();
    renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
      document: personWithImage(),
      readOnlyNoticeId: MOCK_ARCHIVED_NOTICE_ID,
    });
    const filename = await screen.findByText(MOCK_TILE.filename);
    const replace = screen.queryByRole('button', {
      name: t('replaceNamed', FIELD),
    });

    expect(filename).toBeVisible();
    expect(replace).not.toBeInTheDocument();
  });

  describe('with an image chosen', () => {
    beforeEach(async () => {
      answerImages();
      renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
        document: personWithImage(),
      });
      await screen.findByText(MOCK_TILE.filename);
    });

    it('gives this use its own focal point, and takes it away again', async () => {
      const openFocal = screen.getByRole('button', {
        name: t('focalPointNamed', FIELD),
      });
      await user.click(openFocal);
      const point = screen.getByRole('slider');
      await user.type(point, USER_EVENT_KEY.ARROW_RIGHT);
      const done = screen.getByRole('button', { name: t('done') });
      await user.click(done);
      await user.click(openFocal);
      const useImagePoint = screen.getByRole('button', {
        name: t('useImageFocalPoint'),
      });
      await user.click(useImagePoint);
      await user.click(openFocal);
      const removedUseImagePoint = screen.queryByRole('button', {
        name: t('useImageFocalPoint'),
      });

      expect(removedUseImagePoint).not.toBeInTheDocument();
    });
  });
});
