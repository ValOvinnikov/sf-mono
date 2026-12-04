import { faker } from '@faker-js/faker';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { getFieldImagesAction } from '@platform/server/content/media/get-field-images-action';
import { listMediaAction } from '@platform/server/content/media/list-media-action';
import { DocumentProbe } from '@platform/testing/content-editor/document-probe';
import { renderPostContent } from '@platform/testing/content-editor/render-post-content';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_ALT_TEXT,
  mockMediaTile,
} from '@platform/testing/media/fixtures';
import {
  mockFieldImagesResult,
  mockMediaTileWithAltText,
  mockPickerListing,
} from '@platform/testing/media/picker-fixtures';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { toAssetReference } from '@platform/utils/reference-value/reference-value';
import {
  IMAGE_LAYOUT,
  IMAGE_LAYOUT_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { readMembers, readObject } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import userEvent from '@testing-library/user-event';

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
const MOCK_TYPED_ALT = faker.lorem.words(2);
const MOCK_TILE = mockMediaTileWithAltText();
const MOCK_OTHER_TILE = mockMediaTile();

vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/media/get-field-images-action');
vi.mock('@platform/server/content/media/list-media-action');

const mockBodyImage = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
    asset: toAssetReference(MOCK_TILE.id),
    ...fields,
  });

const answerImages = (images = [MOCK_TILE, MOCK_OTHER_TILE]) =>
  vi
    .mocked(getFieldImagesAction)
    .mockResolvedValue(
      mockFieldImagesResult({ images, askedIds: [MOCK_TILE.id] }),
    );

const storedImageOf = (document: TMaybeUndefined<TContentDocument>) =>
  readMembers(readObject(document)[POST_FIELD.CONTENT])
    .map(readObject)
    .find(({ _type }) => _type === PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE);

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
  const onDocument = vi.fn<(document: TContentDocument) => void>();

  beforeEach(() => {
    onDocument.mockClear();
    answerImages();
    vi.mocked(listMediaAction).mockResolvedValue(
      mockPickerListing([MOCK_TILE, MOCK_OTHER_TILE]),
    );
  });

  describe('from the insert menu', () => {
    let item: HTMLElement;

    beforeEach(async () => {
      renderPostContent(
        [mockTextBlock({ text: MOCK_PARAGRAPH })],
        <DocumentProbe onDocument={onDocument} />,
      );
      item = await openImageMenuItem();
    });

    it('is offered with its hint', () => {
      expect(item).toHaveTextContent(imageCopy.hint);
    });

    describe('once chosen', () => {
      beforeEach(async () => {
        await userEvent.click(item);
      });

      describe('with an image picked', () => {
        let alt: HTMLElement;

        beforeEach(async () => {
          await pickTile(MOCK_TILE.filename);
          alt = await screen.findByRole('textbox', {
            name: fieldsCopy.alt.label,
          });
        });

        it('adds it and opens on its alt text from Media', async () => {
          expect(alt).toHaveValue(MOCK_MEDIA_ALT_TEXT);
          await waitFor(() => {
            expect(alt).toHaveFocus();
          });
        });

        it('keeps every character typed into its alt text', async () => {
          await userEvent.clear(alt);
          await userEvent.type(alt, MOCK_TYPED_ALT);

          expect(alt).toHaveValue(MOCK_TYPED_ALT);
          await waitFor(() => {
            expect(storedImageOf(onDocument.mock.lastCall?.[0])).toMatchObject({
              [IMAGE_ALT_FIELD]: MOCK_TYPED_ALT,
            });
          });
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
    let content: readonly unknown[];

    beforeEach(async () => {
      content = [
        mockTextBlock({ text: MOCK_PARAGRAPH }),
        mockBodyImage({
          [IMAGE_ALT_FIELD]: MOCK_ALT,
          [IMAGE_LAYOUT_FIELD]: IMAGE_LAYOUT.FLOAT_LEFT,
        }),
      ];
      renderPostContent(content, <DocumentProbe onDocument={onDocument} />);
      await screen.findByText(MOCK_TILE.filename);
    });

    it('shows its alt text with Focal point and Replace', () => {
      const block = screen.getByRole('group', {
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

    it('keeps the image unchanged while it is left untouched', () => {
      const document = onDocument.mock.lastCall?.[0];

      expect(document?.[POST_FIELD.CONTENT]).toEqual(content);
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

      it('stores the new image with its alt text and layout kept on Replace', async () => {
        const replace = screen.getByRole('button', {
          name: tField('replaceNamed', FIELD),
        });
        await userEvent.click(replace);
        await pickTile(MOCK_OTHER_TILE.filename);

        await waitFor(() => {
          expect(storedImageOf(onDocument.mock.lastCall?.[0])).toMatchObject({
            asset: toAssetReference(MOCK_OTHER_TILE.id),
            [IMAGE_ALT_FIELD]: MOCK_ALT,
            [IMAGE_LAYOUT_FIELD]: IMAGE_LAYOUT.FLOAT_LEFT,
          });
        });
      });
    });
  });

  it('opens on Fix with the message under Alt text for an image without one', async () => {
    renderPostContent([mockBodyImage()]);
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
    renderPostContent([
      mockTextBlock({ text: MOCK_PARAGRAPH }),
      mockBodyImage(),
    ]);
    const note = await screen.findByText(tField('deleted'));
    const remove = screen.getByRole('button', {
      name: tField('removeNamed', FIELD),
    });
    await userEvent.click(remove);

    expect(note).not.toBeInTheDocument();
  });
});
