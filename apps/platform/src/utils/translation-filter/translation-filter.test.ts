import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { resolveTranslationFilter } from './translation-filter';

const { EN, NL } = LOCALE_ISO_CODES;
const { ALL, DRAFT, UNTRANSLATED } = CONTENT_LIST_STATUS;
const MOCK_DUTCH_SCOPE = {
  isMultilingual: true,
  defaultLanguage: EN,
  shownLanguage: NL,
};

describe(resolveTranslationFilter, () => {
  it('keeps the not-translated filter in a language other than the default', () => {
    expect(resolveTranslationFilter(UNTRANSLATED, MOCK_DUTCH_SCOPE)).toEqual({
      translationLanguage: NL,
      filter: UNTRANSLATED,
    });
  });

  it.each([
    ['the default language', { ...MOCK_DUTCH_SCOPE, shownLanguage: EN }],
    ['a one-language site', { ...MOCK_DUTCH_SCOPE, isMultilingual: false }],
  ])('reads the not-translated filter as all in %s', (_case, scope) => {
    expect(resolveTranslationFilter(UNTRANSLATED, scope)).toEqual({
      translationLanguage: undefined,
      filter: ALL,
    });
  });

  it('leaves any other filter as chosen', () => {
    expect(resolveTranslationFilter(DRAFT, MOCK_DUTCH_SCOPE).filter).toBe(
      DRAFT,
    );
  });
});
