import { TEMPLATE_KIND_FILTER_ALL } from '@platform/constants/template-list';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import type { TTemplateListQuery } from '@platform/utils/template-list-query/template-list-query';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import {
  LOCALE_BCP47_TAGS,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { countBy } from 'remeda';

export type TTemplateListRow = TContentListRow & {
  useCount: number;
  isOnlyOfKind: boolean;
};

export type TTemplateCopySource = Pick<TContentListRow, 'id' | 'type'> & {
  title: string;
};

export type TTemplateListPage = {
  rows: TTemplateListRow[];
  sectionTotal: number;
  copySources: TTemplateCopySource[];
};

type TTemplateListScope = {
  locale: TLocaleIsoCode;
  untitledTitle: (type: string) => string;
};

export const toTemplateListPage = (
  rows: readonly (TContentListRow & { useCount: number })[],
  { kind, search }: TTemplateListQuery,
  { locale, untitledTitle }: TTemplateListScope,
): TTemplateListPage => {
  const kindCounts = countBy(rows, ({ type }) => type);
  const titleOf = ({ title, type }: TContentListRow) =>
    title ?? untitledTitle(type);
  const shown = rows.filter(
    (row) =>
      (kind === TEMPLATE_KIND_FILTER_ALL || row.type === kind) &&
      matchesTitleSearch(titleOf(row), search, locale),
  );

  return {
    rows: shown
      .map((row) => ({ ...row, isOnlyOfKind: kindCounts[row.type] === 1 }))
      .sort((a, b) =>
        titleOf(a).localeCompare(titleOf(b), LOCALE_BCP47_TAGS[locale]),
      ),
    sectionTotal: rows.length,
    copySources: rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: titleOf(row),
    })),
  };
};
