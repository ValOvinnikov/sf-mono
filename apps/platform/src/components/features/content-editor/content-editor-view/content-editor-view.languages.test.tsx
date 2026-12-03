import { CONTENT_SAVE_STATUS_TEST_ID } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { mockContentEditorViewProps } from '@platform/testing/content-editor/editor-view-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/navigation');

const { EN, NL, FR } = LOCALE_ISO_CODES;
const tLanguage = makeEnTranslator('contentLanguage');
const tLanguageNames = makeEnTranslator('languageNames');
const ENGLISH_SWITCHER = tLanguage('switcherLabel', {
  language: tLanguageNames(EN),
});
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
    setup(
      mockContentLanguageState({
        offered: [EN, NL, FR],
        live: [EN, NL],
        current: FR,
      }),
    );

    const notice = screen.getByRole('note');

    expect(notice).toHaveTextContent(
      tLanguage('keptDescription', { language: tLanguageNames(FR) }),
    );
  });
});
