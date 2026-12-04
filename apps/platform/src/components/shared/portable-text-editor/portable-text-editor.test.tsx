import { faker } from '@faker-js/faker';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTROL_MODE } from '@platform/constants/control-mode';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  mockLinkedTextBlock,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { SIZE, VOICE_PORTABLE_TEXT_SCHEMA } from '@shinefold/config';
import { RICH_TEXT_LIST, RICH_TEXT_STYLE } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PortableTextEditor } from './portable-text-editor';

faker.seed(5995);

const t = makeEnTranslator('portableTextEditorToolbar');

const MOCK_LABEL = faker.lorem.word();
const MOCK_PLACEHOLDER = faker.lorem.sentence();
const MOCK_DESCRIPTION_ID = faker.string.alpha(8);
const MOCK_LINK_TEXT = faker.lorem.words(2);
const MOCK_URL = faker.internet.url({ appendSlash: true });
const MOCK_ITEM_ONE = faker.lorem.words(3);
const MOCK_ITEM_TWO = faker.lorem.words(3);
const MOCK_ITEM_THREE = faker.lorem.words(3);
const MOCK_ITEM_FOUR = faker.lorem.words(3);
const MOCK_ITEM_FIVE = faker.lorem.words(3);

const MOCK_ARTICLE_SCHEMA = {
  styles: Object.values(RICH_TEXT_STYLE).map((name) => ({ name })),
};

const mockLinkBody = (href: string) => [
  mockLinkedTextBlock(MOCK_LINK_TEXT, { _type: 'link', href }),
];

const setup = customRender(PortableTextEditor, {
  initialValue: [],
  onChange: vi.fn(),
  field: { label: MOCK_LABEL },
});

describe(`<${PortableTextEditor.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('with the default schema', () => {
    beforeEach(() => {
      setup();
    });

    it('is an enabled, named, multiline text field', () => {
      const field = screen.getByRole('textbox', { name: MOCK_LABEL });

      expect(field).toBeVisible();
      expect(field).toHaveAttribute(ARIA_ATTRIBUTE.MULTILINE, String(true));
      expect(field).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
    });

    it.each([t('bold'), t('headingToggle'), t('bulletList')])(
      'offers the %s control',
      (name) => {
        const control = screen.getByRole('button', { name });

        expect(control).toBeVisible();
      },
    );

    it('keeps the single heading toggle and offers no style menu', () => {
      const headingToggle = screen.getByRole('button', {
        name: t('headingToggle'),
      });
      const styleMenu = screen.queryByRole('button', {
        name: t('paragraph'),
      });

      expect(headingToggle).toBeVisible();
      expect(styleMenu).not.toBeInTheDocument();
    });
  });

  describe('with the Voice schema', () => {
    beforeEach(() => {
      setup({ schema: VOICE_PORTABLE_TEXT_SCHEMA });
    });

    it('moves focus between toolbar controls with the arrow keys', async () => {
      const boldButton = screen.getByRole('button', { name: t('bold') });
      const italicButton = screen.getByRole('button', { name: t('italic') });

      await user.tab();
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);
      expect(italicButton).toHaveFocus();

      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);
      expect(boldButton).toHaveFocus();
    });

    it('jumps to the first and last toolbar control with Home and End', async () => {
      const linkButton = screen.getByRole('button', { name: t('link') });
      const boldButton = screen.getByRole('button', { name: t('bold') });

      await user.tab();
      await user.keyboard(USER_EVENT_KEY.END);
      expect(linkButton).toHaveFocus();

      await user.keyboard(USER_EVENT_KEY.HOME);
      expect(boldButton).toHaveFocus();
    });

    it('returns focus to the text with Escape', async () => {
      const field = screen.getByRole('textbox', { name: MOCK_LABEL });

      await user.tab();
      await user.keyboard(USER_EVENT_KEY.ESCAPE);

      await vi.waitFor(() => expect(field).toHaveFocus());
    });

    it.each([t('bold'), t('italic')])(
      'announces %s as not pressed while its format is inactive',
      (name) => {
        const toggle = screen.getByRole('button', { name });

        expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.PRESSED, String(false));
      },
    );
  });

  describe('with the Voice schema at either size', () => {
    it.each([SIZE.MD, SIZE.SM])(
      'offers only Bold, Italic and Link, by name, at size %s',
      (size) => {
        setup({ schema: VOICE_PORTABLE_TEXT_SCHEMA, size });

        const controls = screen.getAllByRole('button');
        const allowedControls = [t('bold'), t('italic'), t('link')].map(
          (name) => screen.getByRole('button', { name }),
        );

        expect(controls).toEqual(allowedControls);
      },
    );
  });

  describe('when disabled', () => {
    beforeEach(() => {
      setup({ mode: CONTROL_MODE.DISABLED });
    });

    it('hides the formatting toolbar', () => {
      const boldButton = screen.queryByRole('button', { name: t('bold') });

      expect(boldButton).not.toBeInTheDocument();
    });

    it('conveys its disabled state to assistive technology', () => {
      const field = screen.getByRole('textbox', { name: MOCK_LABEL });

      expect(field).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(field).toHaveAttribute(ARIA_ATTRIBUTE.MULTILINE, String(true));
      expect(field).not.toHaveAttribute('tabindex');
    });
  });

  it('announces a read-only editor as focusable and read-only, with no toolbar', () => {
    setup({ mode: CONTROL_MODE.READ_ONLY });

    const field = screen.getByRole('textbox', { name: MOCK_LABEL });
    const toolbarButton = screen.queryByRole('button');

    expect(field).toHaveAttribute(ARIA_ATTRIBUTE.READONLY, String(true));
    expect(field).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
    expect(field).toHaveAttribute('tabindex', '0');
    expect(toolbarButton).not.toBeInTheDocument();
  });

  it('shows the placeholder while empty', () => {
    setup({ field: { label: MOCK_LABEL, placeholder: MOCK_PLACEHOLDER } });

    const placeholder = screen.getByText(MOCK_PLACEHOLDER);

    expect(placeholder).toBeVisible();
  });

  it('marks the field invalid and points it at its description', () => {
    setup({
      field: {
        label: MOCK_LABEL,
        isInvalid: true,
        describedBy: MOCK_DESCRIPTION_ID,
      },
    });

    const field = screen.getByRole('textbox', { name: MOCK_LABEL });

    expect(field).toHaveAttribute(ARIA_ATTRIBUTE.INVALID, String(true));
    expect(field).toHaveAttribute(
      ARIA_ATTRIBUTE.DESCRIBEDBY,
      MOCK_DESCRIPTION_ID,
    );
  });

  it('renders an authored link with a safe href as a working anchor', async () => {
    setup({ initialValue: mockLinkBody(MOCK_URL) });

    const link = await screen.findByRole('link', { name: MOCK_LINK_TEXT });

    expect(link).toHaveAttribute('href', MOCK_URL);
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '  JaVaScRiPt:alert(1)',
  ])('strips the unsafe href %j from an authored link', async (href) => {
    setup({ initialValue: mockLinkBody(href) });

    const linkText = await screen.findByText(MOCK_LINK_TEXT);
    const link = screen.queryByRole('link');

    expect(linkText).toBeVisible();
    expect(link).not.toBeInTheDocument();
  });

  it('renders a fourth-level heading and a quote as real elements', async () => {
    setup({
      schema: MOCK_ARTICLE_SCHEMA,
      initialValue: [
        mockTextBlock({ text: MOCK_ITEM_ONE, style: RICH_TEXT_STYLE.H4 }),
        mockTextBlock({
          text: MOCK_ITEM_TWO,
          style: RICH_TEXT_STYLE.BLOCKQUOTE,
        }),
      ],
    });

    const heading = await screen.findByRole('heading', {
      level: 4,
      name: MOCK_ITEM_ONE,
    });
    const quote = screen.getByRole('blockquote');

    expect(heading).toBeVisible();
    expect(quote).toHaveTextContent(MOCK_ITEM_TWO);
  });

  it('renders bulleted and numbered list items inside real list containers', async () => {
    setup({
      initialValue: [
        mockTextBlock({ text: MOCK_ITEM_ONE, listItem: RICH_TEXT_LIST.BULLET }),
        mockTextBlock({ text: MOCK_ITEM_TWO, listItem: RICH_TEXT_LIST.BULLET }),
        mockTextBlock({
          text: MOCK_ITEM_THREE,
          listItem: RICH_TEXT_LIST.NUMBER,
        }),
        mockTextBlock({
          text: MOCK_ITEM_FOUR,
          listItem: RICH_TEXT_LIST.NUMBER,
        }),
      ],
    });

    const items = await screen.findAllByRole('listitem');
    const lists = screen.getAllByRole('list');
    const [, , firstNumberedList, secondNumberedList] = lists;

    expect(items.map((item) => item.textContent)).toEqual([
      MOCK_ITEM_ONE,
      MOCK_ITEM_TWO,
      MOCK_ITEM_THREE,
      MOCK_ITEM_FOUR,
    ]);
    expect(lists).toHaveLength(4);
    expect(firstNumberedList).toHaveAttribute('start', '1');
    expect(secondNumberedList).toHaveAttribute('start', '2');
  });

  it('conveys the set size and position of each item in a four-item list', async () => {
    setup({
      initialValue: [
        MOCK_ITEM_ONE,
        MOCK_ITEM_TWO,
        MOCK_ITEM_THREE,
        MOCK_ITEM_FOUR,
      ].map((text) => mockTextBlock({ text, listItem: RICH_TEXT_LIST.BULLET })),
    });

    const items = await screen.findAllByRole('listitem');
    const positions = items.map((item) => [
      item.getAttribute(ARIA_ATTRIBUTE.POSINSET),
      item.getAttribute(ARIA_ATTRIBUTE.SETSIZE),
    ]);

    expect(positions).toEqual([
      ['1', '4'],
      ['2', '4'],
      ['3', '4'],
      ['4', '4'],
    ]);
  });

  it('continues an outer numbered list past a nested sub-list', async () => {
    setup({
      initialValue: [
        mockTextBlock({ text: MOCK_ITEM_ONE, listItem: RICH_TEXT_LIST.NUMBER }),
        mockTextBlock({ text: MOCK_ITEM_TWO, listItem: RICH_TEXT_LIST.NUMBER }),
        mockTextBlock({
          text: MOCK_ITEM_THREE,
          listItem: RICH_TEXT_LIST.BULLET,
          level: 2,
        }),
        mockTextBlock({
          text: MOCK_ITEM_FOUR,
          listItem: RICH_TEXT_LIST.BULLET,
          level: 2,
        }),
        mockTextBlock({
          text: MOCK_ITEM_FIVE,
          listItem: RICH_TEXT_LIST.NUMBER,
        }),
      ],
    });

    const items = await screen.findAllByRole('listitem');
    const findItem = (text: string) =>
      items.find((item) => within(item).queryByText(text));
    const outerThirdItem = findItem(MOCK_ITEM_FIVE);
    const nestedFirstItem = findItem(MOCK_ITEM_THREE);
    const nestedSecondItem = findItem(MOCK_ITEM_FOUR);

    expect(outerThirdItem).toHaveAttribute(ARIA_ATTRIBUTE.POSINSET, '3');
    expect(outerThirdItem).toHaveAttribute(ARIA_ATTRIBUTE.SETSIZE, '3');
    expect(nestedFirstItem).toHaveAttribute(ARIA_ATTRIBUTE.POSINSET, '1');
    expect(nestedFirstItem).toHaveAttribute(ARIA_ATTRIBUTE.SETSIZE, '2');
    expect(nestedSecondItem).toHaveAttribute(ARIA_ATTRIBUTE.POSINSET, '2');
    expect(nestedSecondItem).toHaveAttribute(ARIA_ATTRIBUTE.SETSIZE, '2');
  });
});
