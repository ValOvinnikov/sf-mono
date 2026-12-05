import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import { isTranslatedPageType } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TContentListEmptiness = Pick<TContentListQuery, 'search'> &
  Partial<Pick<TContentListQuery, 'status'>> & {
    section: TEditableContentSection;
    sectionTotal: number;
    translationLanguageName: TMaybeUndefined<string>;
  };

const isPerLanguageSection = (section: TEditableContentSection) =>
  CONTENT_SECTION_EDITORS[section].types.every(isTranslatedPageType);

export const contentListEmptyMessage = (
  tEditor: TLooseTranslator,
  {
    section,
    status,
    search,
    sectionTotal,
    translationLanguageName,
  }: TContentListEmptiness,
): string => {
  if (sectionTotal === 0) {
    return translationLanguageName && isPerLanguageSection(section)
      ? tEditor(`sections.${section}.emptyInLanguage`, {
          language: translationLanguageName,
        })
      : tEditor(`sections.${section}.empty`);
  }
  if (search) return tEditor(`sections.${section}.noMatches`, { search });

  return translationLanguageName && status === CONTENT_LIST_STATUS.UNTRANSLATED
    ? tEditor('everythingTranslated', { language: translationLanguageName })
    : tEditor(`sections.${section}.noFilterMatches`);
};
