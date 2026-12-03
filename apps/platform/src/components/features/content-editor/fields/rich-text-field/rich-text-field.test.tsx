import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { customRender, screen } from '@platform/testing/custom-render';
import {
  FIELD_KIND,
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import userEvent from '@testing-library/user-event';

import { RichTextField } from './rich-text-field';
import { readRichTextShape } from './to-editor-schema';

faker.seed(8434);

const toolbarCopy = messages.portableTextEditorToolbar;
const MOCK_LABEL = faker.lorem.words(2);
const MOCK_HINT = faker.lorem.sentence();
const MOCK_LINKED_TEXT = faker.lorem.words(2);

const fieldShape = (typeName: string, fieldName: string): TRichTextShape => {
  const type = findContentType(typeName);
  const field =
    type && 'fields' in type
      ? type.fields.find(({ name }) => name === fieldName)
      : undefined;
  const valueField = field?.kind === FIELD_KIND.LOCALIZED ? field.of : field;
  const shape = valueField && readRichTextShape(valueField);

  if (!shape) throw new Error(`${typeName}.${fieldName} is not rich text`);

  return shape;
};

const BIO_SHAPE = fieldShape(PERSON_TYPE, 'bio');
const ANSWER_SHAPE = fieldShape('block_faq', 'answer');
const HEADING_SHAPE = fieldShape('moduleHeadingBlock', 'heading');
const SUMMARY_SHAPE = fieldShape('postTakeaways', 'summary');

const mockLinkedBlock = () => {
  const linkKey = faker.string.alphanumeric(8);

  return {
    _type: 'block',
    _key: faker.string.alphanumeric(8),
    style: RICH_TEXT_STYLE.NORMAL,
    markDefs: [
      {
        _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        _key: linkKey,
        reference: { _type: 'reference', _ref: faker.string.uuid() },
      },
    ],
    children: [
      {
        _type: 'span',
        _key: faker.string.alphanumeric(8),
        text: MOCK_LINKED_TEXT,
        marks: [linkKey],
      },
    ],
  };
};

const setup = customRender(RichTextField, {
  formField: { label: MOCK_LABEL, hint: MOCK_HINT },
  shape: BIO_SHAPE,
  value: [],
  onChange: vi.fn(),
  isReadOnly: false,
});

const toolbarButtonNames = () =>
  screen
    .getAllByRole('button')
    .map(
      (button) =>
        button.getAttribute(ARIA_ATTRIBUTE.LABEL) ?? button.textContent,
    );

describe(`<${RichTextField.name}/>`, () => {
  describe('for a bio', () => {
    beforeEach(() => {
      setup();
    });

    it('names the text by its label and describes it with its help', () => {
      const text = screen.getByRole('textbox', { name: MOCK_LABEL });

      expect(text).toHaveAccessibleDescription(MOCK_HINT);
    });

    it('offers bold, italic and more formatting, with no lists or link control', () => {
      const names = toolbarButtonNames();

      expect(names).toEqual([
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.moreFormatting,
      ]);
    });

    it('puts subscript and superscript, and no strike-through, under more formatting', async () => {
      const moreFormatting = screen.getByRole('button', {
        name: toolbarCopy.moreFormatting,
      });

      await userEvent.click(moreFormatting);
      const items = await screen.findAllByRole('menuitemcheckbox');

      expect(items.map((item) => item.textContent)).toEqual([
        toolbarCopy.subscript,
        toolbarCopy.superscript,
      ]);
    });

    it('names the shortcut of a toggle that has one', () => {
      const bold = screen.getByRole('button', { name: toolbarCopy.bold });

      expect(bold).toHaveAttribute(
        ARIA_ATTRIBUTE.KEYSHORTCUTS,
        'Meta+B Control+B',
      );
    });
  });

  it('offers an FAQ answer bulleted and numbered lists', () => {
    setup({ shape: ANSWER_SHAPE });
    const names = toolbarButtonNames();

    expect(names).toEqual([
      toolbarCopy.bold,
      toolbarCopy.italic,
      toolbarCopy.moreFormatting,
      toolbarCopy.bulletList,
      toolbarCopy.numberedList,
    ]);
  });

  it('offers a post summary bold, italic and lists, and nothing more', () => {
    setup({ shape: SUMMARY_SHAPE });
    const names = toolbarButtonNames();

    expect(names).toEqual([
      toolbarCopy.bold,
      toolbarCopy.italic,
      toolbarCopy.bulletList,
      toolbarCopy.numberedList,
    ]);
  });

  it('offers a heading the highlight alone, on a single line', () => {
    setup({ shape: HEADING_SHAPE });
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });
    const names = toolbarButtonNames();

    expect(names).toEqual([toolbarCopy.highlight]);
    expect(text).toHaveAttribute(ARIA_ATTRIBUTE.MULTILINE, String(false));
  });

  it('shows a linked text without dropping it', async () => {
    setup({ value: [mockLinkedBlock()] });
    const linkedText = await screen.findByText(MOCK_LINKED_TEXT);

    expect(linkedText).toBeVisible();
  });

  it('shows an embedded block as a locked card naming its kind', async () => {
    const codeShape: TRichTextShape = {
      ...BIO_SHAPE,
      embeds: [PORTABLE_TEXT_BLOCK_TYPE.CODE],
    };
    setup({
      shape: codeShape,
      value: [
        {
          _type: PORTABLE_TEXT_BLOCK_TYPE.CODE,
          _key: faker.string.alphanumeric(8),
          code: faker.lorem.word(),
        },
      ],
    });
    const kind = await screen.findByText(messages.contentModel.code.title);
    const note = screen.getByText(messages.contentDocumentForm.comingSoon);

    expect(kind).toBeVisible();
    expect(note).toBeVisible();
  });

  it('is read-only with no toolbar when the field cannot be edited', () => {
    setup({ isReadOnly: true });
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });
    const buttons = screen.queryAllByRole('button');

    expect(text).toHaveAttribute(ARIA_ATTRIBUTE.READONLY, String(true));
    expect(buttons).toEqual([]);
  });
});
