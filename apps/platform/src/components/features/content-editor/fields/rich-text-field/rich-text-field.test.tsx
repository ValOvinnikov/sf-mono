import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { LIVE_REGION_TEST_ID } from '@platform/constants/live-region';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { TOOLBAR_FULL_ROW_MIN_WIDTH } from '@platform/constants/portable-text';
import { POST_FIELD } from '@platform/constants/post-editor';
import { RICH_TEXT_LINK_TEST_ID } from '@platform/constants/rich-text-link';
import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { saveRichTextLinkAction } from '@platform/server/content/save-rich-text-link-action';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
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
  mockBlockObject,
  mockLinkedTextBlock,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { pastePortableText } from '@platform/testing/portable-text-editor/paste-portable-text';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { tenantSiteUrl } from '@platform/utils/routes/routes';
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
  BODY_FIELD,
  findContentType,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import { linkReferenceField } from '@shinefold/config/content-model/fields';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { SLASH } from './components/insert-control/slash-query';
import { offeredRichTextInserts } from './inserts/registry';
import { RichTextField } from './rich-text-field';
import { readRichTextShape } from './to-editor-schema';

faker.seed(8434);

const toolbarCopy = messages.portableTextEditorToolbar;
const linkCopy = messages.contentEditor.richText.link;
const insertCopy = messages.contentEditor.richText.insert;
const cookieListCopy = insertCopy.kinds.cookieList;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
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
const ARTICLE_SHAPE = fieldShape('module_content', BODY_FIELD);
const SECTION_SHAPE = fieldShape(
  PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
  BODY_FIELD,
);

const MOCK_FIELD_PATH = [POST_FIELD.CONTENT];
const { COOKIE_LIST } = PORTABLE_TEXT_BLOCK_TYPE;

const mockCookieList = () => mockBlockObject(COOKIE_LIST);
const keysOf = (value: readonly { _key?: unknown }[]) =>
  value.map(({ _key }) => _key);
const announced = (copy: string) => copy.replace('{kind}', cookieListCopy.name);
const ARTICLE_KIND = 'an article';
const SECTION_KIND = 'an expandable section';
const ARTICLE_INSERTS = offeredRichTextInserts(ARTICLE_SHAPE.embeds);
const PLACED_AT_ONCE = ARTICLE_INSERTS.findIndex(({ Chooser }) => !Chooser);

const MOCK_LINKED_PAGE = {
  id: faker.string.uuid(),
  title: faker.lorem.words(3),
  address: `/${faker.lorem.slug()}`,
  isPublished: true,
};
const openCopy = new RegExp(`^${linkCopy.card.openDestination}`);

const hoverLinkedText = async (name?: string) => {
  const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
  await userEvent.hover(linkedText);

  return screen.findByRole('dialog', name ? { name } : undefined);
};

const mockLinkRef = (linkId = faker.string.uuid()) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [linkReferenceField().name]: reference(linkId),
});

await vi.hoisted(async () => {
  const { stubEditorGeometry } =
    await import('@platform/testing/portable-text-editor/stub-editor-geometry');
  stubEditorGeometry();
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

    describe('with a full toolbar row on a wide screen', () => {
      beforeEach(() => {
        stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
        setup({ shape: ARTICLE_SHAPE });
      });

      it('lays out style, marks and link, then List and Quote', () => {
        const names = toolbarButtonNames();

        expect(names).toEqual([
          toolbarCopy.paragraph,
          toolbarCopy.bold,
          toolbarCopy.italic,
          toolbarCopy.underlined,
          toolbarCopy.inlineCode,
          linkCopy.link,
          toolbarCopy.moreFormatting,
          toolbarCopy.listToggle,
          toolbarCopy.quote,
          insertCopy.insert,
        ]);
      });

      it('shows List as an icon toggle named by its tooltip', () => {
        const list = screen.getByRole('button', {
          name: toolbarCopy.listToggle,
        });

        expect(list).not.toHaveTextContent(toolbarCopy.listToggle);
      });
    });

    describe('in a toolbar too narrow for one row on a wide screen', () => {
      let restoreResizeObserver: () => void;

      beforeEach(() => {
        stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
        restoreResizeObserver = stubResizeObserver(() => ({
          width: TOOLBAR_FULL_ROW_MIN_WIDTH - 1,
          height: 0,
        }));
        setup({ shape: ARTICLE_SHAPE });
      });

      afterEach(() => restoreResizeObserver());

      it('moves underline, code and both lists under more formatting', async () => {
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
          linkCopy.link,
          toolbarCopy.moreFormatting,
          toolbarCopy.quote,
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

      it('keeps Insert named while it shows its icon alone', () => {
        const insert = screen.getByRole('button', { name: insertCopy.insert });

        expect(insert).toBeVisible();
      });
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
          linkCopy.link,
          toolbarCopy.moreFormatting,
          toolbarCopy.quote,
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

      it('quotes the block with Quote and presses it', async () => {
        const quote = screen.getByRole('button', { name: toolbarCopy.quote });

        await userEvent.click(quote);

        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith([
            expect.objectContaining({ style: RICH_TEXT_STYLE.BLOCKQUOTE }),
          ]);
        });
        expect(quote).toHaveAttribute(ARIA_ATTRIBUTE.PRESSED, String(true));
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

        expect(option).toHaveTextContent(
          tInsert(`kinds.${ARTICLE_INSERTS[0]?.type}.name`),
        );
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
        const options = within(listbox).getAllByRole('option');

        expect(status).toHaveTextContent(
          tInsert('matches', { count: options.length }),
        );
      });

      describe('on Enter', () => {
        beforeEach(async () => {
          await userEvent.keyboard(
            USER_EVENT_KEY.ARROW_DOWN.repeat(PLACED_AT_ONCE),
          );
          await userEvent.keyboard(USER_EVENT_KEY.ENTER);
        });

        it('inserts the highlighted option in place of the /', async () => {
          await waitFor(() => {
            expect(onChange).toHaveBeenLastCalledWith([
              expect.objectContaining({
                _type: ARTICLE_INSERTS[PLACED_AT_ONCE]?.type,
              }),
            ]);
          });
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

  describe('with a linked text whose link exists', () => {
    const setupLink = (
      overrides: Partial<TRichTextLink> = {},
      fieldOverrides: Partial<ComponentProps<typeof RichTextField>> = {},
    ) => {
      const linkId = faker.string.uuid();
      vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
        isLoaded: true,
        links: [mockRichTextLink(linkId, overrides)],
      });
      setup({
        value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef(linkId))],
        ...fieldOverrides,
      });
    };

    describe('as a saved link', () => {
      beforeEach(async () => {
        setupLink();
        await waitFor(() => {
          expect(resolveRichTextLinksAction).toHaveBeenCalled();
        });
      });

      it('leaves it unmarked', async () => {
        const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
        const deletedMark = screen.queryByText(linkCopy.destinationDeleted);

        expect(deletedMark).not.toBeInTheDocument();
        expect(linkedText).toBeVisible();
      });

      describe('once its text is clicked', () => {
        let card: HTMLElement;

        beforeEach(async () => {
          const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
          await userEvent.click(linkedText);
          card = await screen.findByRole('dialog', { name: MOCK_LINK_TITLE });
        });

        it('keeps the Edit link dialog closed', () => {
          const dialog = screen.queryByRole('dialog', {
            name: linkCopy.editTitle,
          });

          expect(card).toBeVisible();
          expect(dialog).not.toBeInTheDocument();
        });

        describe('after Tab from the text', () => {
          beforeEach(async () => {
            await userEvent.tab();
          });

          it('focuses the card actions', () => {
            const edit = within(card).getByRole('button', {
              name: linkCopy.card.editLink,
            });

            expect(edit).toHaveFocus();
          });

          it('returns focus to the text on Escape', async () => {
            await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);
            const text = screen.getByRole('textbox', { name: MOCK_LABEL });

            await waitFor(() => {
              expect(card).not.toBeInTheDocument();
            });
            expect(text).toHaveFocus();
          });
        });
      });

      describe('once hovered', () => {
        let card: HTMLElement;

        beforeEach(async () => {
          card = await hoverLinkedText(MOCK_LINK_TITLE);
        });

        it('opens the Edit link dialog from Edit', async () => {
          const edit = within(card).getByRole('button', {
            name: linkCopy.card.editLink,
          });
          await userEvent.click(edit);
          const dialog = await screen.findByRole('dialog', {
            name: linkCopy.editTitle,
          });

          expect(dialog).toBeVisible();
        });

        it('closes on Escape', async () => {
          await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);

          await waitFor(() => {
            expect(card).not.toBeInTheDocument();
          });
        });
      });
    });

    it('shows the page it goes to and its address on hover', async () => {
      setupLink({ title: undefined, page: MOCK_LINKED_PAGE });
      const card = await hoverLinkedText(MOCK_LINKED_PAGE.title);
      const open = within(card).getByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(MOCK_LINKED_PAGE.address);
      expect(open).toHaveAttribute(
        'href',
        `${tenantSiteUrl(MOCK_TENANT_DOMAIN)}${MOCK_LINKED_PAGE.address}`,
      );
    });

    it('shows a web address in full, opening in a new tab', async () => {
      setupLink({
        linkType: LINK_TYPE.EXTERNAL,
        url: MOCK_ADDRESS,
        openInNewTab: true,
      });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const open = within(card).getByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(MOCK_ADDRESS);
      expect(card).toHaveTextContent(linkCopy.card.opensInNewTab);
      expect(open).toHaveAttribute('href', MOCK_ADDRESS);
    });

    it('says a page is not published yet and offers no Open', async () => {
      setupLink({ page: { ...MOCK_LINKED_PAGE, isPublished: false } });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const open = within(card).queryByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(linkCopy.card.notPublished);
      expect(open).not.toBeInTheDocument();
    });

    it('names the card Link while the link resolves', async () => {
      vi.mocked(resolveRichTextLinksAction).mockReturnValue(
        new Promise(() => {}),
      );
      setup({
        value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef())],
      });
      const card = await hoverLinkedText(linkCopy.link);

      expect(card).toBeVisible();
    });

    it('offers Open and no Edit when the field cannot be edited', async () => {
      setupLink({ page: MOCK_LINKED_PAGE }, { isReadOnly: true });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const buttons = within(card).queryAllByRole('button');
      const links = within(card).queryAllByRole('link');

      expect(buttons).toEqual([]);
      expect(links).toHaveLength(1);
    });
  });

  describe('with a linked text whose link was deleted', () => {
    beforeEach(async () => {
      setup({ value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef())] });
      await screen.findByText(linkCopy.destinationDeleted);
    });

    it('shows the linked text without dropping it', () => {
      const linkedText = screen.getByText(MOCK_LINKED_TEXT);

      expect(linkedText).toBeVisible();
    });

    it('marks it as pointing at a deleted destination', () => {
      const link = screen.getByTestId(RICH_TEXT_LINK_TEST_ID);

      expect(link).toHaveTextContent(
        `${MOCK_LINKED_TEXT}${linkCopy.destinationDeleted}`,
      );
    });

    it('says on hover that the link was deleted, with no Open', async () => {
      const card = await hoverLinkedText();
      const open = within(card).queryByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(linkCopy.broken.LINK_DELETED);
      expect(open).not.toBeInTheDocument();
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
        const card = await hoverLinkedText();
        const edit = within(card).getByRole('button', {
          name: linkCopy.card.editLink,
        });
        await userEvent.click(edit);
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

  it('locks a block whose form it cannot open, naming its kind', async () => {
    const tableShape: TRichTextShape = {
      ...BIO_SHAPE,
      embeds: [PORTABLE_TEXT_BLOCK_TYPE.TABLE],
    };
    setup({
      shape: tableShape,
      value: [mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.TABLE)],
      isLocalized: true,
    });
    const kind = await screen.findByText(messages.contentModel.table.title);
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
