import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { resolveTranslationFilter } from './translation-filter';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_DUTCH_SCOPE = {
  isMultilingual: true,
  defaultLanguage: EN,
  shownLanguage: NL,
};

describe(resolveTranslationFilter, () => {
  it('offers Not translated in a language other than the default', () => {
    expect(
      resolveTranslationFilter(
        CONTENT_LIST_STATUS.UNTRANSLATED,
        MOCK_DUTCH_SCOPE,
      ),
    ).toEqual({
      translationLanguage: NL,
      status: CONTENT_LIST_STATUS.UNTRANSLATED,
    });
  });

  it.each([
    ['in the default language', { ...MOCK_DUTCH_SCOPE, shownLanguage: EN }],
    ['on a one-language site', { ...MOCK_DUTCH_SCOPE, isMultilingual: false }],
  ])('reads Not translated as All %s', (_case, scope) => {
    expect(
      resolveTranslationFilter(CONTENT_LIST_STATUS.UNTRANSLATED, scope),
    ).toEqual({
      translationLanguage: undefined,
      status: CONTENT_LIST_STATUS.ALL,
    });
  });

  it('leaves any other filter as chosen', () => {
    expect(
      resolveTranslationFilter(CONTENT_LIST_STATUS.DRAFT, MOCK_DUTCH_SCOPE)
        .status,
    ).toBe(CONTENT_LIST_STATUS.DRAFT);
  });
});
