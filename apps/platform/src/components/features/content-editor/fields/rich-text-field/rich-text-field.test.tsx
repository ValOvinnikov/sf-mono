import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import { LIVE_REGION_TEST_ID } from '@platform/constants/live-region';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { saveRichTextLinkAction } from '@platform/server/content/save-rich-text-link-action';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockRichTextLink } from '@platform/testing/content-editor/rich-text-link-fixtures';
import {
  fireEvent,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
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
import * as R from 'remeda';

import { SLASH } from './components/insert-control/slash-query';
import { RichTextField } from './rich-text-field';
import { readRichTextShape } from './to-editor-schema';

faker.seed(8434);

const toolbarCopy = messages.portableTextEditorToolbar;
const linkCopy = messages.contentEditor.richText.link;
const insertCopy = messages.contentEditor.richText.insert;
const cookieListCopy = insertCopy.kinds.cookieList;
const codeCopy = messages.contentEditor.richText.code;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const tRichText = makeEnTranslator('contentEditor.richText');
const MOCK_UNMATCHED_QUERY = 'zz';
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
const HEADING_SHAPE = fieldShape('moduleHeadingBlock', POST_FIELD.HEADING);
const SUMMARY_SHAPE = fieldShape('postTakeaways', 'summary');
const ARTICLE_SHAPE = fieldShape('module_content', 'body');
const SECTION_SHAPE = fieldShape(
  PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
  'body',
);

const MOCK_FIELD_PATH = [POST_FIELD.CONTENT];
const { COOKIE_LIST, CODE } = PORTABLE_TEXT_BLOCK_TYPE;

const mockCookieList = () => ({
  _type: COOKIE_LIST,
  _key: faker.string.alphanumeric(8),
});
const keysOf = (value: readonly { _key?: unknown }[]) =>
  value.map(({ _key }) => _key);
const announced = (copy: string) => copy.replace('{kind}', cookieListCopy.name);
const ARTICLE_KIND = 'an article';
const SECTION_KIND = 'an expandable section';

const mockLinkRef = (linkId = faker.string.uuid()) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [linkReferenceField().name]: reference(linkId),
});

vi.hoisted(() => {
  Object.defineProperty(InputEvent.prototype, 'getTargetRanges', {
    configurable: true,
    value: () => [],
  });
  Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
    configurable: true,
    value: () => new DOMRect(),
  });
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
      path={MOCK_FIELD_PATH}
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

    it('names why Link is unavailable until text is selected', () => {
      const link = screen.getByRole('button', { name: linkCopy.link });

      expect(link).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(link).toHaveAccessibleDescription(linkCopy.selectText);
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
        insertCopy.insert,
      ]);
    });

    describe('when empty', () => {
      beforeEach(() => setup({ shape: ARTICLE_SHAPE }));

      it('moves all but style, bold and italic under more formatting on a phone', async () => {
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
          insertCopy.insert,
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

      it('invites a /', () => {
        const placeholder = screen.getByText(insertCopy.placeholder);

        expect(placeholder).toBeVisible();
      });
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
    describe('typing / at the start of an empty paragraph', () => {
      const onChange = vi.fn();
      let text: HTMLElement;
      let listbox: HTMLElement;

      beforeEach(async () => {
        onChange.mockClear();
        setup({ shape: ARTICLE_SHAPE, onChange });
        text = screen.getByRole('textbox', { name: MOCK_LABEL });
        await userEvent.click(text);
        await userEvent.keyboard(SLASH);
        listbox = await screen.findByRole('listbox', {
          name: insertCopy.insert,
        });
      });

      it('opens the insert list with its first option selected', () => {
        const [option] = within(listbox).getAllByRole('option');

        expect(option).toHaveTextContent(insertCopy.kinds.code.name);
        expect(option).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
        expect(text).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));
        expect(text).toHaveAttribute(ARIA_ATTRIBUTE.CONTROLS, listbox.id);
        expect(text).toHaveAttribute(
          ARIA_ATTRIBUTE.ACTIVEDESCENDANT,
          option?.id,
        );
      });

      it('says how many blocks match', () => {
        const status = screen.getByTestId(LIVE_REGION_TEST_ID);

        expect(status).toHaveTextContent(tInsert('matches', { count: 2 }));
      });

      describe('on Enter', () => {
        beforeEach(async () => {
          await userEvent.keyboard(USER_EVENT_KEY.ENTER);
        });

        it('inserts the selected option in place of the /', async () => {
          await waitFor(() => {
            expect(onChange).toHaveBeenLastCalledWith([
              expect.objectContaining({ _type: CODE }),
            ]);
          });
        });

        it('opens a new code block on its language', async () => {
          const language = await screen.findByRole('combobox', {
            name: codeCopy.languageLabel,
          });

          await waitFor(() => {
            expect(language).toHaveFocus();
          });
          expect(language).toHaveTextContent(codeCopy.languages.text);
        });
      });

      it('closes and keeps the / on Escape', async () => {
        await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);
        const slash = screen.getByText(SLASH);

        expect(listbox).not.toBeInTheDocument();
        expect(slash).toBeVisible();
        expect(text).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));
      });

      it('closes when nothing matches what follows the /', async () => {
        await userEvent.keyboard(MOCK_UNMATCHED_QUERY);

        await waitFor(() => {
          expect(listbox).not.toBeInTheDocument();
        });
      });

      it('closes when the / is deleted', async () => {
        await userEvent.keyboard(USER_EVENT_KEY.BACKSPACE);

        await waitFor(() => {
          expect(listbox).not.toBeInTheDocument();
        });
      });
    });

    describe('on a wide screen', () => {
      beforeEach(() => stubMatchingMediaQuery(MEDIA_QUERY.MD_UP));

      describe('with the insert menu open', () => {
        const onChange = vi.fn();
        const paragraph = mockTextBlock({ text: MOCK_PARAGRAPH });
        let item: HTMLElement;

        beforeEach(async () => {
          onChange.mockClear();
          setup({ shape: ARTICLE_SHAPE, value: [paragraph], onChange });
          await placeCaretIn(MOCK_PARAGRAPH);
          const insert = screen.getByRole('button', {
            name: insertCopy.insert,
          });
          await userEvent.click(insert);
          item = await screen.findByRole('menuitem', {
            name: new RegExp(cookieListCopy.name),
          });
        });

        it('offers the cookie list with its hint', () => {
          expect(item).toHaveTextContent(cookieListCopy.hint);
        });

        it('adds the cookie list after the paragraph and announces it', async () => {
          await userEvent.click(item);
          const status = screen.getByTestId(LIVE_REGION_TEST_ID);
          const summary = await screen.findByText(cookieListCopy.summary);

          await waitFor(() => {
            expect(onChange).toHaveBeenLastCalledWith([
              expect.objectContaining({ _key: paragraph._key }),
              expect.objectContaining({
                _type: COOKIE_LIST,
                _key: expect.any(String),
              }),
            ]);
          });
          expect(status).toHaveTextContent(announced(insertCopy.inserted));
          expect(summary).toBeVisible();
        });
      });

      describe('with a code block written in the Studio', () => {
        const onChange = vi.fn();
        const code = {
          _type: CODE,
          _key: faker.string.alphanumeric(8),
          language: CODE_LANGUAGE.TYPESCRIPT,
          filename: faker.system.fileName(),
          code: faker.lorem.words(3),
          highlightedLines: [faker.number.int({ min: 1, max: 9 })],
        };

        beforeEach(() => {
          onChange.mockClear();
          setup({ shape: ARTICLE_SHAPE, value: [code], onChange });
        });

        it('names the block by its filename and language', async () => {
          const block = await screen.findByRole('group', {
            name: `${insertCopy.kinds.code.name} ${tRichText('code.summary', {
              filename: code.filename,
              language: codeCopy.languages.typescript,
            })}`,
          });

          expect(block).toBeVisible();
        });

        it('drops an emptied filename and keeps the rest', async () => {
          const edit = await screen.findByRole('button', {
            name: insertCopy.edit,
          });
          await userEvent.click(edit);
          const filename = screen.getByRole('textbox', {
            name: codeCopy.filenameLabel,
          });
          await userEvent.clear(filename);

          await waitFor(() => {
            const [block] = onChange.mock.lastCall?.[0] ?? [];

            expect(block).toEqual(R.omit(code, ['filename']));
          });
        });
      });

      describe('with a cookie list between two paragraphs', () => {
        const onChange = vi.fn();
        const before = mockTextBlock();
        const after = mockTextBlock({ text: MOCK_PARAGRAPH });
        const cookieList = mockCookieList();
        const keys = keysOf([before, cookieList, after]);
        const lastKeys = () => keysOf(onChange.mock.lastCall?.[0] ?? []);

        beforeEach(() => {
          onChange.mockClear();
          setup({
            shape: ARTICLE_SHAPE,
            value: [before, cookieList, after],
            onChange,
          });
        });

        it('names the block by its kind and summary', async () => {
          const block = await screen.findByRole('group', {
            name: `${cookieListCopy.name} ${cookieListCopy.summary}`,
          });

          expect(block).toBeVisible();
        });

        it.each([
          {
            action: insertCopy.moveUp,
            copy: insertCopy.movedUp,
            order: [1, 0, 2],
          },
          {
            action: insertCopy.moveDown,
            copy: insertCopy.movedDown,
            order: [0, 2, 1],
          },
        ])(
          'moves it with $action and says so',
          async ({ action, copy, order }) => {
            const move = await screen.findByRole('button', { name: action });
            await userEvent.click(move);
            const status = screen.getByTestId(LIVE_REGION_TEST_ID);

            await waitFor(() => {
              expect(lastKeys()).toEqual(order.map((index) => keys[index]));
            });
            expect(status).toHaveTextContent(announced(copy));
          },
        );

        describe('once removed', () => {
          beforeEach(async () => {
            const remove = await screen.findByRole('button', {
              name: insertCopy.remove,
            });
            await userEvent.click(remove);
          });

          it('leaves the paragraphs and says so', async () => {
            const status = screen.getByTestId(LIVE_REGION_TEST_ID);

            await waitFor(() => {
              expect(lastKeys()).toEqual(keysOf([before, after]));
            });
            expect(status).toHaveTextContent(announced(insertCopy.removed));
          });

          it('keeps focus in the text', async () => {
            const text = screen.getByRole('textbox', { name: MOCK_LABEL });

            await waitFor(() => {
              expect(text).toHaveFocus();
            });
          });

          it('comes back on undo', async () => {
            await placeCaretIn(MOCK_PARAGRAPH);
            await userEvent.keyboard(USER_EVENT_KEY.CONTROL_Z);

            await waitFor(() => {
              expect(lastKeys()).toEqual(keys);
            });
          });
        });
      });

      it('cannot move a lone block either way', async () => {
        setup({ shape: ARTICLE_SHAPE, value: [mockCookieList()] });

        const up = await screen.findByRole('button', {
          name: insertCopy.moveUp,
        });
        const down = screen.getByRole('button', { name: insertCopy.moveDown });

        expect(up).toBeDisabled();
        expect(down).toBeDisabled();
      });
    });

    it('puts a block’s actions in its more actions menu on a phone', async () => {
      setup({
        shape: ARTICLE_SHAPE,
        value: [mockTextBlock(), mockCookieList()],
      });
      const more = await screen.findByRole('button', {
        name: insertCopy.moreActions,
      });

      await userEvent.click(more);
      const items = await screen.findAllByRole('menuitem');

      expect(items.map(({ textContent }) => textContent)).toEqual([
        insertCopy.moveUp,
        insertCopy.moveDown,
        insertCopy.remove,
      ]);
    });

    it('shows a block’s summary and no actions on a read-only text', async () => {
      setup({
        shape: ARTICLE_SHAPE,
        isReadOnly: true,
        value: [mockCookieList()],
      });

      const summary = await screen.findByText(cookieListCopy.summary);
      const buttons = screen.queryAllByRole('button');

      expect(summary).toBeVisible();
      expect(buttons).toEqual([]);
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
    const asideShape: TRichTextShape = {
      ...BIO_SHAPE,
      embeds: [PORTABLE_TEXT_BLOCK_TYPE.ASIDE],
    };
    setup({
      shape: asideShape,
      value: [
        {
          _type: PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
          _key: faker.string.alphanumeric(8),
        },
      ],
    });
    const kind = await screen.findByText(messages.contentModel.aside.title);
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
