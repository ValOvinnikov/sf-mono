import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { mockContentLanguageState } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_LINK_TITLE,
  mockFeatureDocument,
  mockLocalizedString,
  mockSiteDetailsDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { renderHookWithIntl, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { LOCALE_ISO_CODES } from '@shinefold/config';

import { useContentDocumentTitle } from './use-content-document-title';

const tEditor = makeEnTranslator('contentEditor');

describe(useContentDocumentTitle, () => {
  it('names the site details document after its section', () => {
    const { result } = renderHookWithIntl(() =>
      useContentDocumentTitle(mockSiteDetailsDocument(), LOCALE_ISO_CODES.EN),
    );

    expect(result.current).toBe(
      contentSectionName(tEditor, CONTENT_SECTION.SITE_DETAILS),
    );
  });

  it('names any other document after its own title', () => {
    const { result } = renderHookWithIntl(() =>
      useContentDocumentTitle(mockFeatureDocument(), LOCALE_ISO_CODES.EN),
    );

    expect(result.current).toBe(MOCK_LINK_TITLE);
  });

  it('falls back to the default-language title in another language', () => {
    const document = {
      ...mockFeatureDocument(),
      title: mockLocalizedString(MOCK_LINK_TITLE),
    };
    const Title = () => (
      <p>{useContentDocumentTitle(document, LOCALE_ISO_CODES.NL)}</p>
    );

    renderInContentLanguage(
      <Title />,
      mockContentLanguageState({ current: LOCALE_ISO_CODES.NL }),
    );

    const title = screen.getByText(MOCK_LINK_TITLE);

    expect(title).toBeInTheDocument();
  });
});
