import { TRANSLATION_STATE } from '@platform/constants/content-language';
import {
  DUTCH_QUERY,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { MOCK_COPY_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { MOCK_PAGE_TREE_PATH } from '@platform/testing/content-editor/page-tree-fixtures';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { redirect } from 'next/navigation';

import type { TPageTranslations } from './load-page-translations';
import { openPageTranslation } from './open-page-translation';

const { EN, NL, FR } = LOCALE_ISO_CODES;
const editorHref = (id: string) => contentDocumentHref(MOCK_PAGE_TREE_PATH, id);

const MOCK_ENGLISH_PAGE: TPageTranslations = {
  language: EN,
  versionIds: { [EN]: MOCK_CONTENT_DOCUMENT_ID, [NL]: MOCK_COPY_DOCUMENT_ID },
  states: { [FR]: TRANSLATION_STATE.IN_TRASH },
};

describe(openPageTranslation, () => {
  it('opens the page itself in its own language', () => {
    const state = openPageTranslation(
      MOCK_ENGLISH_PAGE,
      mockContentLanguageState(),
      editorHref,
    );

    expect(state).toBeUndefined();
    expect(redirect).not.toHaveBeenCalled();
  });

  it("goes to the chosen language's version, keeping the language", () => {
    const open = () =>
      openPageTranslation(
        MOCK_ENGLISH_PAGE,
        mockContentLanguageState({ current: NL }),
        editorHref,
      );

    expect(open).toThrow(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);
    expect(redirect).toHaveBeenCalledExactlyOnceWith(
      `${editorHref(MOCK_COPY_DOCUMENT_ID)}?${DUTCH_QUERY}`,
    );
  });

  it('returns to the default version when the default is named', () => {
    const open = () =>
      openPageTranslation(
        { ...MOCK_ENGLISH_PAGE, language: NL },
        mockContentLanguageState(),
        editorHref,
      );

    expect(open).toThrow(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);
    expect(redirect).toHaveBeenCalledExactlyOnceWith(
      editorHref(MOCK_CONTENT_DOCUMENT_ID),
    );
  });

  it('says why a language has no version to open', () => {
    const state = openPageTranslation(
      MOCK_ENGLISH_PAGE,
      mockContentLanguageState({ offered: [EN, NL, FR], current: FR }),
      editorHref,
    );

    expect(state).toBe(TRANSLATION_STATE.IN_TRASH);
    expect(redirect).not.toHaveBeenCalled();
  });
});
