import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import {
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import userEvent from '@testing-library/user-event';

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

vi.mock('@platform/server/content/resolve-rich-text-links-action');

const insertCopy = messages.contentEditor.richText.insert;
const cookieListCopy = insertCopy.kinds.cookieList;
const MOCK_LABEL = 'Body';
const SLASH = '/';
const MOCK_UNMATCHED_QUERY = 'zz';
const ARTICLE_TEXT = findContentType('articleText');
const COOKIE_LIST_MEMBER = expect.objectContaining({
  _type: PORTABLE_TEXT_BLOCK_TYPE.COOKIE_LIST,
});

describe('typing / at the start of an empty paragraph', () => {
  const onChange = vi.fn();
  let menu: HTMLElement;

  beforeEach(async () => {
    onChange.mockClear();
    stubIsContentEditable();
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
    if (ARTICLE_TEXT?.kind !== CONTENT_TYPE_KIND.RICH_TEXT) {
      throw new Error('articleText is not rich text');
    }
    renderInContentDocumentForm(
      <RichTextField
        formField={{ label: MOCK_LABEL }}
        shape={ARTICLE_TEXT}
        path={[]}
        value={[]}
        onChange={onChange}
        isReadOnly={false}
      />,
    );
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });
    await userEvent.click(text);
    await userEvent.keyboard(SLASH);
    menu = await screen.findByRole('menu', { name: insertCopy.insert });
  });

  it('opens the insert menu with its first item highlighted', () => {
    const [item] = within(menu).getAllByRole('menuitem');
    const text = screen.getByRole('textbox', { name: MOCK_LABEL });

    expect(item).toHaveTextContent(cookieListCopy.name);
    expect(text).toHaveAttribute(ARIA_ATTRIBUTE.ACTIVEDESCENDANT, item?.id);
  });

  it('inserts the highlighted item in place of the / on Enter', async () => {
    await userEvent.keyboard(USER_EVENT_KEY.ENTER);

    await waitFor(() => {
      expect(onChange).toHaveBeenLastCalledWith([COOKIE_LIST_MEMBER]);
    });
  });

  it('closes and keeps the / on Escape', async () => {
    await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);
    const slash = screen.getByText(SLASH);

    expect(menu).not.toBeInTheDocument();
    expect(slash).toBeVisible();
  });

  it('closes when nothing matches what follows the /', async () => {
    await userEvent.keyboard(MOCK_UNMATCHED_QUERY);

    await waitFor(() => {
      expect(menu).not.toBeInTheDocument();
    });
  });

  it('closes when the / is deleted', async () => {
    await userEvent.keyboard(USER_EVENT_KEY.BACKSPACE);

    await waitFor(() => {
      expect(menu).not.toBeInTheDocument();
    });
  });
});
