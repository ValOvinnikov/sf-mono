import { faker } from '@faker-js/faker';
import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import { listMediaAction } from '@platform/server/content/media/list-media-action';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import {
  MOCK_MEDIA_ALT_TEXT,
  mockMediaLibrary,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import { mockMediaUploadLimits } from '@platform/testing/media/storage';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { toAssetReference } from '@platform/utils/reference-value/reference-value';
import {
  IMAGE_LAYOUT,
  IMAGE_LAYOUT_FIELD,
  LOCALE_ISO_CODES,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import userEvent from '@testing-library/user-event';
import { omit } from 'remeda';

import { IMAGE_INSERT_COPY_KEY } from './image-insert-copy';

faker.seed(8442);

const insertCopy = messages.contentEditor.richText.insert;
const imageCopy = insertCopy.kinds.bodyImage;
const fieldsCopy = messages.contentModel.bodyImage.fields;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const tField = makeEnTranslator('contentEditor.imageField');
const tPicker = makeEnTranslator('contentEditor.mediaPicker');
const FIELD = { field: messages.contentModel.bodyImage.title };
const MOCK_PARAGRAPH = faker.lorem.words(4);
const MOCK_ALT = faker.lorem.words(3);
const MOCK_TILE = mockMediaTile({
  altText: { [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_ALT_TEXT },
});
const MOCK_OTHER_TILE = mockMediaTile();

await vi.hoisted(async () => {
  const { stubEditorGeometry } =
    await import('@platform/testing/portable-text-editor/stub-editor-geometry');
  stubEditorGeometry();
});

vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/media/get-field-images-action');
vi.mock('@platform/server/content/media/list-media-action');

const mockBodyImage = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
    asset: toAssetReference(MOCK_TILE.id),
    ...fields,
  });

const answerImages = (images = [MOCK_TILE, MOCK_OTHER_TILE]) =>
  vi.mocked(getFieldImagesAction).mockResolvedValue({
    isLoaded: true,
    askedIds: [MOCK_TILE.id],
    images,
  });

const setup = (content: readonly unknown[]) =>
  renderInContentDocumentForm(<ContentField path={[POST_FIELD.CONTENT]} />, {
    document: { ...mockPostDocument(), [POST_FIELD.CONTENT]: content },
  });

const pickTile = async (filename: string) => {
  const picker = await screen.findByRole('dialog', { name: tPicker('title') });
  const tile = await within(picker).findByRole('radio', { name: filename });
  await userEvent.click(tile);
  const confirm = within(picker).getByRole('button', {
    name: tPicker('choose'),
  });
  await userEvent.click(confirm);
};

const openImageMenuItem = async () => {
  const paragraph = await screen.findByText(MOCK_PARAGRAPH);
  await userEvent.click(paragraph);
  const insert = screen.getByRole('button', { name: insertCopy.insert });
  await userEvent.click(insert);

  return screen.findByRole('menuitem', { name: new RegExp(imageCopy.name) });
};

describe('the image insert', () => {
  beforeEach(() => {
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    answerImages();
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
    vi.mocked(listMediaAction).mockResolvedValue({
      isLoaded: true,
      canUpgrade: false,
      ...omit(
        mockMediaLibrary({
          tiles: [MOCK_TILE, MOCK_OTHER_TILE],
          uploadLimits: mockMediaUploadLimits(),
        }),
        ['openImage'],
      ),
    });
  });

  describe('from the insert menu', () => {
    let item: HTMLElement;

    beforeEach(async () => {
      setup([mockTextBlock({ text: MOCK_PARAGRAPH })]);
      item = await openImageMenuItem();
    });

    it('is offered with its hint', () => {
      expect(item).toHaveTextContent(imageCopy.hint);
    });

    describe('once chosen', () => {
      beforeEach(async () => {
        await userEvent.click(item);
      });

      it('adds the image picked and opens on its alt text', async () => {
        await pickTile(MOCK_TILE.filename);
        const alt = await screen.findByRole('textbox', {
          name: fieldsCopy.alt.label,
        });

        expect(alt).toHaveValue(MOCK_MEDIA_ALT_TEXT);
        await waitFor(() => {
          expect(alt).toHaveFocus();
        });
      });

      it('adds nothing when the picker is cancelled', async () => {
        const picker = await screen.findByRole('dialog', {
          name: tPicker('title'),
        });
        const cancel = within(picker).getByRole('button', {
          name: tPicker('cancel'),
        });
        await userEvent.click(cancel);
        const block = screen.queryByRole('group', {
          name: new RegExp(imageCopy.name),
        });

        expect(block).not.toBeInTheDocument();
      });
    });
  });

  describe('with an image written in the Studio', () => {
    beforeEach(async () => {
      setup([
        mockTextBlock({ text: MOCK_PARAGRAPH }),
        mockBodyImage({
          [IMAGE_ALT_FIELD]: MOCK_ALT,
          [IMAGE_LAYOUT_FIELD]: IMAGE_LAYOUT.FLOAT_LEFT,
        }),
      ]);
      await screen.findByText(MOCK_TILE.filename);
    });

    it('shows its alt text with Focal point and Replace', async () => {
      const block = await screen.findByRole('group', {
        name: `${imageCopy.name} ${MOCK_ALT}`,
      });
      const caption = within(block).getByText(
        tInsert(IMAGE_INSERT_COPY_KEY.ALT_TEXT, { alt: MOCK_ALT }),
      );
      const focalPoint = within(block).getByRole('button', {
        name: tField('focalPointNamed', FIELD),
      });
      const replace = within(block).getByRole('button', {
        name: tField('replaceNamed', FIELD),
      });

      expect(caption).toBeVisible();
      expect(focalPoint).toBeVisible();
      expect(replace).toBeVisible();
    });

    describe('once opened', () => {
      let form: HTMLElement;

      beforeEach(async () => {
        const edit = await screen.findByRole('button', {
          name: insertCopy.edit,
        });
        await userEvent.click(edit);
        form = await screen.findByRole('group', { name: imageCopy.name });
      });

      it('shows its layout by name', () => {
        const layout = within(form).getByRole('combobox', {
          name: fieldsCopy.layout.label,
        });

        expect(layout).toHaveTextContent(fieldsCopy.layout.options.FLOAT_LEFT);
      });

      it('keeps its alt text and layout when the image is replaced', async () => {
        const replace = screen.getByRole('button', {
          name: tField('replaceNamed', FIELD),
        });
        await userEvent.click(replace);
        await pickTile(MOCK_OTHER_TILE.filename);
        const filename = await screen.findByText(MOCK_OTHER_TILE.filename);
        const alt = within(form).getByRole('textbox', {
          name: fieldsCopy.alt.label,
        });
        const layout = within(form).getByRole('combobox', {
          name: fieldsCopy.layout.label,
        });

        expect(filename).toBeVisible();
        expect(alt).toHaveValue(MOCK_ALT);
        expect(layout).toHaveTextContent(fieldsCopy.layout.options.FLOAT_LEFT);
      });
    });
  });

  it('opens on Fix with the message under Alt text for an image without one', async () => {
    setup([mockBodyImage()]);
    const summary = await screen.findByText(
      tInsert(IMAGE_INSERT_COPY_KEY.NO_ALT_TEXT),
    );
    const fix = await screen.findByRole('button', { name: insertCopy.fix });
    await userEvent.click(fix);
    const form = await screen.findByRole('group', { name: imageCopy.name });
    const message = await within(form).findByText(
      messages.contentModel.rules.REQUIRED,
    );

    expect(summary).toBeVisible();
    expect(message).toBeVisible();
  });

  it('takes out an image deleted from Media on Remove', async () => {
    answerImages([]);
    setup([mockTextBlock({ text: MOCK_PARAGRAPH }), mockBodyImage()]);
    const note = await screen.findByText(tField('deleted'));
    const remove = screen.getByRole('button', {
      name: tField('removeNamed', FIELD),
    });
    await userEvent.click(remove);

    expect(note).not.toBeInTheDocument();
  });
});
