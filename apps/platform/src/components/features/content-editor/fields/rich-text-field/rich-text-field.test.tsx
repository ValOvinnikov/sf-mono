import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { saveRichTextLinkAction } from '@platform/server/content/save-rich-text-link-action';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockRichTextLink } from '@platform/testing/content-editor/rich-text-link-fixtures';
import { fireEvent, screen, waitFor } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import {
  mockLinkedTextBlock,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { pastePortableText } from '@platform/testing/portable-text-editor/paste-portable-text';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  CONTENT_RULE,
  FIELD_KIND,
  LINK_TYPE,
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import { linkReferenceField } from '@shinefold/config/content-model/fields';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { RichTextField } from './rich-text-field';
import { readRichTextShape } from './to-editor-schema';

faker.seed(8434);

const toolbarCopy = messages.portableTextEditorToolbar;
const linkCopy = messages.contentEditor.richText.link;
const MOCK_LABEL = faker.lorem.words(2);
const MOCK_HINT = faker.lorem.sentence();
const MOCK_LINKED_TEXT = faker.lorem.words(2);
const MOCK_ADDRESS = faker.internet.url();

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

const ALT_GR_DIGIT_0 = {
  code: 'Digit0',
  key: '@',
  ctrlKey: true,
  altKey: true,
};
const MOCK_PARAGRAPH = faker.lorem.words(4);

const BIO_SHAPE = fieldShape(PERSON_TYPE, 'bio');
const ANSWER_SHAPE = fieldShape('block_faq', 'answer');
const HEADING_SHAPE = fieldShape('moduleHeadingBlock', 'heading');
const SUMMARY_SHAPE = fieldShape('postTakeaways', 'summary');
const ARTICLE_SHAPE = fieldShape('module_content', 'body');
const SECTION_SHAPE = fieldShape(
  PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
  'body',
);

const ARTICLE_KIND = 'an article';
const SECTION_KIND = 'an expandable section';

const mockLinkRef = (linkId = faker.string.uuid()) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [linkReferenceField().name]: reference(linkId),
});

vi.mock('@platform/server/content/list-reference-candidates-action');
vi.mock('@platform/server/content/list-saved-links-action');
vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/save-rich-text-link-action');

const setup = (overrides: Partial<ComponentProps<typeof RichTextField>> = {}) =>
  renderInContentDocumentForm(
    <RichTextField
      formField={{ label: MOCK_LABEL, hint: MOCK_HINT }}
      shape={BIO_SHAPE}
      value={[]}
      onChange={vi.fn()}
      isReadOnly={false}
      {...overrides}
    />,
  );

const toolbarButtonNames = () =>
  screen
    .getAllByRole('button')
    .map(
      (button) =>
        button.getAttribute(ARIA_ATTRIBUTE.LABEL) ?? button.textContent,
    );

describe(`<${RichTextField.name}/>`, () => {
  beforeEach(() => {
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
    vi.mocked(listSavedLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
    vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
      isLoaded: true,
      candidates: [],
    });
  });

  describe('for a bio', () => {
    beforeEach(() => {
      setup();
    });

    it('names the text by its label and describes it with its help', () => {
      const text = screen.getByRole('textbox', { name: MOCK_LABEL });

      expect(text).toHaveAccessibleDescription(MOCK_HINT);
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

  it.each([
    {
      kind: 'bio',
      shape: BIO_SHAPE,
      expected: [
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.moreFormatting,
        linkCopy.link,
      ],
    },
    {
      kind: 'FAQ answer',
      shape: ANSWER_SHAPE,
      expected: [
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.moreFormatting,
        toolbarCopy.bulletList,
        toolbarCopy.numberedList,
        linkCopy.link,
      ],
    },
    {
      kind: 'post summary',
      shape: SUMMARY_SHAPE,
      expected: [
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.bulletList,
        toolbarCopy.numberedList,
      ],
    },
  ])(
    'offers a $kind only the formatting its model allows',
    ({ shape, expected }) => {
      setup({ shape });
      const names = toolbarButtonNames();

      expect(names).toEqual(expected);
    },
  );

  describe('for an article', () => {
    beforeEach(() => stubIsContentEditable());

    const openStyleMenu = async () => {
      const trigger = screen.getByRole('button', {
        name: toolbarCopy.paragraph,
      });
      await userEvent.click(trigger);
      return screen.findAllByRole('menuitemradio');
    };

    it('offers the style menu first and every mark toggle on a wide screen', () => {
      stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
      setup({ shape: ARTICLE_SHAPE });

      const names = toolbarButtonNames();

      expect(names).toEqual([
        toolbarCopy.paragraph,
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.underlined,
        toolbarCopy.inlineCode,
        toolbarCopy.moreFormatting,
        toolbarCopy.bulletList,
        toolbarCopy.numberedList,
        linkCopy.link,
      ]);
    });

    it('moves all but style, bold and italic under more formatting on a phone', async () => {
      setup({ shape: ARTICLE_SHAPE });
      const names = toolbarButtonNames();
      const moreFormatting = screen.getByRole('button', {
        name: toolbarCopy.moreFormatting,
      });

      await userEvent.click(moreFormatting);
      const items = await screen.findAllByRole('menuitemcheckbox');

      expect(names).toEqual([
        toolbarCopy.paragraph,
        toolbarCopy.bold,
        toolbarCopy.italic,
        toolbarCopy.moreFormatting,
        linkCopy.link,
      ]);
      expect(items.map((item) => item.textContent)).toEqual([
        toolbarCopy.underlined,
        toolbarCopy.inlineCode,
        toolbarCopy.subscript,
        toolbarCopy.superscript,
        toolbarCopy.strikeThrough,
        toolbarCopy.bulletList,
        toolbarCopy.numberedList,
      ]);
    });

    it.each([
      {
        kind: ARTICLE_KIND,
        shape: ARTICLE_SHAPE,
        expected: [
          toolbarCopy.paragraph,
          toolbarCopy.heading2,
          toolbarCopy.heading3,
          toolbarCopy.heading4,
          toolbarCopy.quote,
        ],
      },
      {
        kind: SECTION_KIND,
        shape: SECTION_SHAPE,
        expected: [
          toolbarCopy.paragraph,
          toolbarCopy.heading4,
          toolbarCopy.quote,
        ],
      },
    ])(
      'offers $kind only the styles its model allows',
      async ({ shape, expected }) => {
        setup({ shape });

        const items = await openStyleMenu();

        expect(items.map((item) => item.textContent)).toEqual(expected);
      },
    );

    const placeCaretIn = async (text: string) => {
      const block = await screen.findByText(text);
      await userEvent.click(block);
    };

    describe('with the caret in a paragraph', () => {
      const onChange = vi.fn();

      beforeEach(async () => {
        onChange.mockClear();
        setup({
          shape: ARTICLE_SHAPE,
          value: [mockTextBlock({ text: MOCK_PARAGRAPH })],
          onChange,
        });
        await placeCaretIn(MOCK_PARAGRAPH);
      });

      it('checks the paragraph style in the style menu', async () => {
        const [paragraph, heading] = await openStyleMenu();

        expect(paragraph).toBeChecked();
        expect(heading).not.toBeChecked();
      });

      it('makes the block a level 4 heading from the style menu', async () => {
        await openStyleMenu();
        const headingFour = screen.getByRole('menuitemradio', {
          name: toolbarCopy.heading4,
        });

        await userEvent.click(headingFour);
        const heading = await screen.findByRole('heading', {
          level: 4,
          name: MOCK_PARAGRAPH,
        });
        const trigger = screen.getByRole('button', {
          name: toolbarCopy.heading4,
        });

        expect(heading).toBeVisible();
        expect(trigger).toBeVisible();
        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith([
            expect.objectContaining({ style: RICH_TEXT_STYLE.H4 }),
          ]);
        });
      });

      it('strikes through the selected text with its shortcut', async () => {
        await userEvent.keyboard(USER_EVENT_KEY.CONTROL_A);
        await userEvent.keyboard(USER_EVENT_KEY.CONTROL_SHIFT_X);

        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith([
            expect.objectContaining({
              children: [
                expect.objectContaining({
                  marks: [RICH_TEXT_DECORATOR.STRIKE_THROUGH],
                }),
              ],
            }),
          ]);
        });
      });
    });

    it.each([
      { kind: ARTICLE_KIND, shape: ARTICLE_SHAPE, style: RICH_TEXT_STYLE.H3 },
      {
        kind: SECTION_KIND,
        shape: SECTION_SHAPE,
        style: RICH_TEXT_STYLE.NORMAL,
      },
    ])(
      'gives the level 3 heading shortcut the style $style in $kind',
      async ({ shape, style }) => {
        const onChange = vi.fn();
        setup({
          shape,
          value: [mockTextBlock({ text: MOCK_PARAGRAPH })],
          onChange,
        });
        await placeCaretIn(MOCK_PARAGRAPH);

        await userEvent.keyboard(USER_EVENT_KEY.CONTROL_A);
        await userEvent.keyboard(USER_EVENT_KEY.CONTROL_ALT_3);
        await userEvent.keyboard(USER_EVENT_KEY.CONTROL_SHIFT_X);

        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith([
            expect.objectContaining({
              style,
              children: [
                expect.objectContaining({
                  marks: [RICH_TEXT_DECORATOR.STRIKE_THROUGH],
                }),
              ],
            }),
          ]);
        });
      },
    );

    it('lets an AltGr character through and keeps the block style', async () => {
      setup({
        shape: ARTICLE_SHAPE,
        value: [
          mockTextBlock({ text: MOCK_PARAGRAPH, style: RICH_TEXT_STYLE.H2 }),
        ],
      });
      await placeCaretIn(MOCK_PARAGRAPH);
      const text = screen.getByRole('textbox', { name: MOCK_LABEL });

      const isTyped = fireEvent.keyDown(text, ALT_GR_DIGIT_0);
      const heading = screen.getByRole('heading', {
        level: 2,
        name: MOCK_PARAGRAPH,
      });

      expect(isTyped).toBe(true);
      expect(heading).toBeVisible();
    });

    it('names no style and checks none when the selection spans two styles', async () => {
      setup({
        shape: ARTICLE_SHAPE,
        value: [
          mockTextBlock({ text: MOCK_PARAGRAPH, style: RICH_TEXT_STYLE.H2 }),
          mockTextBlock({ style: RICH_TEXT_STYLE.H3 }),
        ],
      });
      await placeCaretIn(MOCK_PARAGRAPH);
      await userEvent.keyboard(USER_EVENT_KEY.CONTROL_A);

      const trigger = await screen.findByRole('button', {
        name: toolbarCopy.textStyle,
      });
      await userEvent.click(trigger);
      const items = await screen.findAllByRole('menuitemradio');

      expect(items.filter((item) => item.ariaChecked === String(true))).toEqual(
        [],
      );
    });
  });

  it('offers a heading the highlight alone, on a single line', () => {
    setup({ shape: HEADING_SHAPE });
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });
    const names = toolbarButtonNames();

    expect(names).toEqual([toolbarCopy.highlight]);
    expect(text).toHaveAttribute(ARIA_ATTRIBUTE.MULTILINE, String(false));
  });

  it('keeps the target of a pasted linked word', async () => {
    const onChange = vi.fn();
    const linkRef = mockLinkRef();
    setup({ onChange });
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });

    await pastePortableText(text, [
      mockLinkedTextBlock(MOCK_LINKED_TEXT, linkRef),
    ]);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith([
        expect.objectContaining({
          markDefs: [expect.objectContaining(linkRef)],
        }),
      ]);
    });
  });

  it('names why Link is unavailable until text is selected', () => {
    setup();
    const link = screen.getByRole('button', { name: linkCopy.link });

    expect(link).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    expect(link).toHaveAccessibleDescription(linkCopy.selectText);
  });

  it('leaves a linked text unmarked while its link exists', async () => {
    const linkId = faker.string.uuid();
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [mockRichTextLink(linkId)],
    });
    setup({
      value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef(linkId))],
    });
    await waitFor(() => {
      expect(resolveRichTextLinksAction).toHaveBeenCalled();
    });
    const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
    const deletedMark = screen.queryByTitle(linkCopy.destinationDeleted);

    expect(deletedMark).not.toBeInTheDocument();
    expect(linkedText).toBeVisible();
  });

  describe('with a linked text whose link was deleted', () => {
    beforeEach(async () => {
      setup({ value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef())] });
      await screen.findByTitle(linkCopy.destinationDeleted);
    });

    it('shows the linked text without dropping it', () => {
      const linkedText = screen.getByText(MOCK_LINKED_TEXT);

      expect(linkedText).toBeVisible();
    });

    it('marks it as pointing at a deleted destination', () => {
      const linkedText = screen.getByTitle(linkCopy.destinationDeleted);

      expect(linkedText).toHaveTextContent(
        `${MOCK_LINKED_TEXT}${linkCopy.destinationDeleted}`,
      );
    });

    describe('with its dialog open', () => {
      const saveAddress = async () => {
        const addressTab = screen.getByRole('button', {
          name: linkCopy.targets.ADDRESS,
        });
        await userEvent.click(addressTab);
        const address = screen.getByRole('textbox', {
          name: linkCopy.targets.ADDRESS,
        });
        await userEvent.type(address, MOCK_ADDRESS);
        const save = screen.getByRole('button', { name: linkCopy.save });
        await userEvent.click(save);

        return address;
      };

      beforeEach(async () => {
        const linkedText = screen.getByTitle(linkCopy.destinationDeleted);
        await userEvent.click(linkedText);
      });

      it('says the link it pointed to was deleted', async () => {
        const dialog = await screen.findByRole('dialog', {
          name: linkCopy.editTitle,
        });

        expect(dialog).toHaveTextContent(linkCopy.broken.LINK_DELETED);
      });

      it('shows the rule message when a web address is refused', async () => {
        vi.mocked(saveRichTextLinkAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.INVALID,
          fieldErrors: { url: { reason: CONTENT_RULE.LINK_ADDRESS } },
        });
        const address = await saveAddress();

        await waitFor(() => {
          expect(address).toHaveAccessibleDescription(
            `${linkCopy.addressHint} ${messages.contentModel.rules.LINK_ADDRESS}`,
          );
        });
        expect(saveRichTextLinkAction).toHaveBeenCalledWith(
          expect.objectContaining({
            destination: {
              linkType: LINK_TYPE.EXTERNAL,
              url: MOCK_ADDRESS,
              openInNewTab: false,
            },
          }),
        );
      });

      it('says the link could not be saved when saving fails', async () => {
        vi.mocked(saveRichTextLinkAction).mockResolvedValue(
          toOutcome(ACTION_OUTCOME.SERVER_ERROR),
        );
        await saveAddress();
        const alert = await screen.findByText(linkCopy.saveFailed);

        expect(alert).toBeVisible();
      });
    });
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
