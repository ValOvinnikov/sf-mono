import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import {
  ENGLISH_SWITCHER,
  keptLanguageTitle,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { mockContentEditorViewProps } from '@platform/testing/content-editor/editor-view-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/navigation');

const NOTHING_TO_PUBLISH = messages.contentEditor.publish.nothingToPublish;

const setup = (state = mockContentLanguageState()) =>
  renderInContentLanguage(
    <ContentEditorView {...mockContentEditorViewProps()} />,
    state,
  );

describe(`<${ContentEditorView.name}/> in a site with more than one language`, () => {
  it('puts the language switcher after the save status and before the publish action', () => {
    setup();

    const saveStatus = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
    const switcher = screen.getByRole('button', { name: ENGLISH_SWITCHER });
    const [publish] = screen.getAllByRole('button', {
      name: NOTHING_TO_PUBLISH,
    });

    expect(saveStatus.compareDocumentPosition(switcher)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(switcher.compareDocumentPosition(publish!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('warns above the form while a kept language is chosen', () => {
    setup(mockContentLanguageState(MOCK_KEPT_FRENCH));

    const notice = screen.getByText(keptLanguageTitle(LOCALE_ISO_CODES.FR));

    expect(notice).toBeVisible();
  });
});
