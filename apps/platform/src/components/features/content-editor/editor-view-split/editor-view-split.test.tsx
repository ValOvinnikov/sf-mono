import { EditorPreviewMemoryProvider } from '@platform/components/features/content-editor/editor-preview-memory';
import { PreviewToggleButton } from '@platform/components/features/content-editor/preview-toggle-button';
import { CONTENT_PREVIEW_HIDDEN_COOKIE } from '@platform/constants/preview';
import messages from '@platform/i18n/messages/en.json';
import { clearCookie } from '@platform/testing/clear-cookie';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { EditorViewSplit } from './editor-view-split';

const splitFaker = createMockFaker(8996);
const MOCK_EDIT_TEXT = splitFaker.lorem.words(3);
const MOCK_PREVIEW_TEXT = splitFaker.lorem.words(3);
const TOGGLE_NAME = messages.contentEditor.previewToggle;
const PREVIEW_TAB_NAME = { name: messages.viewTabs.previewTab };

const setup = (isInitiallyHidden: boolean) =>
  renderWithIntl(
    <EditorPreviewMemoryProvider isInitiallyHidden={isInitiallyHidden}>
      <PreviewToggleButton />
      <EditorViewSplit
        edit={<p>{MOCK_EDIT_TEXT}</p>}
        preview={<p>{MOCK_PREVIEW_TEXT}</p>}
      />
    </EditorPreviewMemoryProvider>,
  );

const pressToggle = (user: UserEvent) => {
  const toggle = screen.getByRole('button', { name: TOGGLE_NAME });
  return user.click(toggle);
};

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
});

afterEach(() => {
  clearCookie(CONTENT_PREVIEW_HIDDEN_COOKIE);
});

describe(`<${EditorViewSplit.name}/>`, () => {
  describe('beside the edit column, shown', () => {
    beforeEach(() => {
      stubLgUpWindow();
      setup(false);
    });

    it('shows the preview with the Preview button pressed', () => {
      const preview = screen.getByText(MOCK_PREVIEW_TEXT);
      const toggle = screen.getByRole('button', {
        name: TOGGLE_NAME,
        pressed: true,
      });

      expect(preview).toBeInTheDocument();
      expect(toggle).toBeInTheDocument();
    });

    it('hides the preview, loading none of it, and remembers the choice', async () => {
      await pressToggle(user);
      const preview = screen.queryByText(MOCK_PREVIEW_TEXT);
      const toggle = screen.getByRole('button', {
        name: TOGGLE_NAME,
        pressed: false,
      });

      expect(preview).not.toBeInTheDocument();
      expect(toggle).toBeInTheDocument();
      expect(document.cookie).toBe(
        `${CONTENT_PREVIEW_HIDDEN_COOKIE}=${String(true)}`,
      );
    });
  });

  describe('beside the edit column, remembered hidden', () => {
    beforeEach(() => {
      stubLgUpWindow();
      setup(true);
    });

    it('starts with only the edit column', () => {
      const preview = screen.queryByText(MOCK_PREVIEW_TEXT);
      const edit = screen.getByText(MOCK_EDIT_TEXT);

      expect(preview).not.toBeInTheDocument();
      expect(edit).toBeInTheDocument();
    });

    it('brings the preview back and remembers it shown', async () => {
      await pressToggle(user);
      const preview = screen.getByText(MOCK_PREVIEW_TEXT);

      expect(preview).toBeInTheDocument();
      expect(document.cookie).toBe(
        `${CONTENT_PREVIEW_HIDDEN_COOKIE}=${String(false)}`,
      );
    });
  });

  it('keeps the Preview tab on a narrow screen while the preview is hidden', async () => {
    setup(true);
    const tab = screen.getByRole('tab', PREVIEW_TAB_NAME);
    await user.click(tab);
    const preview = screen.getByText(MOCK_PREVIEW_TEXT);

    expect(preview).toBeInTheDocument();
  });
});
