import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';

import { useFormLanguage } from './use-form-language';

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_LANGUAGE_TEST_ID = 'form-language';

const LanguageProbe = ({ document }: { document: TContentDocument }) => (
  <output data-testid={MOCK_LANGUAGE_TEST_ID}>
    {useFormLanguage(document, EN)}
  </output>
);

describe(useFormLanguage, () => {
  it('uses the language chosen in the switcher for a shared document', () => {
    renderInContentDocumentForm(
      <LanguageProbe document={mockLinkDocument()} />,
      {
        languageState: mockContentLanguageState({ current: NL }),
      },
    );

    const language = screen.getByTestId(MOCK_LANGUAGE_TEST_ID);

    expect(language).toHaveTextContent(NL);
  });

  it('uses a per-language document’s own language', () => {
    renderWithIntl(
      <LanguageProbe document={mockLinkDocument({ language: FR })} />,
    );

    const language = screen.getByTestId(MOCK_LANGUAGE_TEST_ID);

    expect(language).toHaveTextContent(FR);
  });

  it('follows the enclosing form’s language inside an in-place form', () => {
    renderInContentDocumentForm(
      <LanguageProbe document={mockLinkDocument({ language: FR })} />,
      { languageState: mockContentLanguageState({ current: NL }) },
    );

    const language = screen.getByTestId(MOCK_LANGUAGE_TEST_ID);

    expect(language).toHaveTextContent(NL);
  });
});
