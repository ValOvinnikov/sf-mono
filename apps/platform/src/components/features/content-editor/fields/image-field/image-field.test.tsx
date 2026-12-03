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
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_ALT_TEXT,
  MOCK_MEDIA_FILENAME,
  mockBlobUrl,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { mockMediaStorage } from '@platform/testing/media/storage';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { toAssetReference } from '@platform/utils/reference-value/reference-value';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  BYTES_PER_MB,
  LOCALE_ISO_CODES,
  PERSON_TYPE,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { upload } from '@vercel/blob/client';

vi.mock('@platform/server/content/media/get-field-images-action');
vi.mock('@platform/server/content/media/list-media-action');
vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@vercel/blob/client', () => ({ upload: vi.fn() }));

const t = makeEnTranslator('contentEditor.imageField');
const tPicker = makeEnTranslator('contentEditor.mediaPicker');
const { image: IMAGE_COPY } = messages.contentModel.person.fields;
const ALT_LABEL = messages.contentModel.localizedImageWithAlt.fields.alt.label;
const FIELD = { field: IMAGE_COPY.label };
const PERSON_IMAGE = imageFieldOf(PERSON_TYPE);
const IMAGE_PATH = [PERSON_IMAGE.name];
const MOCK_TILE = mockMediaTile({
  altText: { [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_ALT_TEXT },
});
const MOCK_UPLOADED_TILE = mockMediaTile({ filename: MOCK_MEDIA_FILENAME });
const MOCK_ROOM_BYTES = 10 * BYTES_PER_MB;

const personWithImage = () =>
  mockPersonDocument({
    [PERSON_IMAGE.name]: {
      _type: 'localizedImageWithAlt',
      asset: toAssetReference(MOCK_TILE.id),
    },
  });

const answerImages = (images = [MOCK_TILE]) =>
  vi.mocked(getFieldImagesAction).mockResolvedValue({
    isLoaded: true,
    askedIds: [MOCK_TILE.id, MOCK_UPLOADED_TILE.id],
    images,
  });

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  vi.mocked(listMediaAction).mockResolvedValue({
    isLoaded: true,
    tiles: [MOCK_TILE],
    total: 1,
    totalPages: 1,
    canUpgrade: false,
    storage: mockMediaStorage(),
    uploadLimits: {
      tenantId: MOCK_TENANT_ID,
      uploadLimitBytes: MOCK_ROOM_BYTES,
      remainingBytes: MOCK_ROOM_BYTES,
    },
  });
});

describe('image field', () => {
  describe('with no image chosen', () => {
    beforeEach(() => {
      renderInContentDocumentForm(<ContentField path={IMAGE_PATH} />, {
        document: mockPersonDocument(),
      });
    });

    it('says so and offers Choose, named for the field', () => {
      const note = screen.getByText(t('noImage'));
      const choose = screen.getByRole('button', {
        name: t('chooseNamed', FIELD),
      });

      expect(note).toBeVisible();
      expect(choose).toBeVisible();
    });

    describe('in the picker', () => {
      let picker: HTMLElement;
      let tile: HTMLElement;

      beforeEach(async () => {
        const choose = screen.getByRole('button', {
          name: t('chooseNamed', FIELD),
        });
        await user.click(choose);
        picker = await screen.findByRole('dialog', { name: tPicker('title') });
        tile = await within(picker).findByRole('radio', {
          name: MOCK_TILE.filename,
        });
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
        const uploadedUrl = mockBlobUrl(MOCK_MEDIA_FILENAME);
        vi.mocked(upload).mockResolvedValue({
          url: uploadedUrl,
          downloadUrl: uploadedUrl,
          pathname: MOCK_MEDIA_FILENAME,
          contentType: IMAGE_CONTENT_TYPE.JPEG,
          contentDisposition: MOCK_MEDIA_FILENAME,
          etag: MOCK_MEDIA_FILENAME,
        });
        vi.mocked(recordMediaUploadAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.SUCCESS,
          asset: { id: MOCK_UPLOADED_TILE.id, url: uploadedUrl },
        });
        answerImages([MOCK_UPLOADED_TILE]);
        const fileInput = screen.getByTestId(MEDIA_UPLOAD_INPUT_TEST_ID);
        await user.upload(
          fileInput,
          new File([new Uint8Array(1)], MOCK_MEDIA_FILENAME, {
            type: IMAGE_CONTENT_TYPE.JPEG,
          }),
        );
        const replace = await screen.findByRole('button', {
          name: t('replaceNamed', FIELD),
        });
        const filename = screen.getByText(MOCK_MEDIA_FILENAME);

        expect(replace).toBeVisible();
        expect(filename).toBeVisible();
      });

      it('chooses a tile on Enter', async () => {
        await user.click(tile);
        await user.keyboard('{Enter}');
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
      await user.type(point, '{ArrowRight}');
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
