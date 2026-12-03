import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

type TContentListEmptiness = {
  section: TEditableContentSection;
  search: string;
  sectionTotal: number;
};

export const contentListEmptyMessage = (
  tEditor: TLooseTranslator,
  { section, search, sectionTotal }: TContentListEmptiness,
): string => {
  if (sectionTotal === 0) return tEditor(`sections.${section}.empty`);

  return search
    ? tEditor(`sections.${section}.noMatches`, { search })
    : tEditor(`sections.${section}.noFilterMatches`);
};
