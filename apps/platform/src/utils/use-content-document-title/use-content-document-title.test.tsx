import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  MOCK_LINK_TITLE,
  mockFeatureDocument,
  mockSiteDetailsDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderHookWithIntl } from '@platform/testing/custom-render';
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
});
