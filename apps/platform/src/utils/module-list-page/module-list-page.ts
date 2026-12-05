import type { TContentFieldLock } from '@platform/constants/content-editor';
import {
  MODULE_LIST_FILTER,
  MODULE_USAGE,
  type TModuleListFilter,
} from '@platform/constants/module-list';
import type { TModuleUses } from '@platform/server/content-editor/module-uses';
import {
  contentTranslationLanguage,
  isUntranslated,
  type TContentListLanguages,
} from '@platform/utils/content-list-page/content-list-page';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { groupModuleTypesByKind } from '@platform/utils/module-kind-groups/module-kind-groups';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import type {
  TContentModuleKind,
  TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import {
  hasArrayGotItems,
  hasArrayGotMultipleItems,
  isOneOf,
} from '@shinefold/utils/primitives';
import { mapToObj, values } from 'remeda';

export type TModuleListRow = TContentListRow & {
  uses: TModuleUses;
  lock: TMaybeUndefined<TContentFieldLock>;
};

type TModuleListGroup = {
  kind: TContentModuleKind;
  rows: TModuleListRow[];
};

export type TModuleListPage = {
  groups: TModuleListGroup[];
  filter: TModuleListFilter;
  counts: Record<TModuleListFilter, number>;
  sectionTotal: number;
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  isMultilingual: boolean;
};

type TModuleListScope = TContentListLanguages & {
  locale: TLocaleIsoCode;
  untitledTitle: (type: string) => string;
};

export const moduleUsage = ({ pages, templates }: TModuleUses) => {
  const places = [...pages, ...templates];
  if (hasArrayGotMultipleItems(places)) return MODULE_USAGE.SEVERAL;

  return hasArrayGotItems(places) ? MODULE_USAGE.ONE : MODULE_USAGE.NONE;
};

export const toModuleListPage = (
  rows: readonly TModuleListRow[],
  query: TModuleListQuery,
  { locale, untitledTitle, ...languages }: TModuleListScope,
): TModuleListPage => {
  const translationLanguage = contentTranslationLanguage(languages);
  const filter =
    !translationLanguage && query.filter === MODULE_LIST_FILTER.UNTRANSLATED
      ? MODULE_LIST_FILTER.ALL
      : query.filter;
  const searched = rows.filter(({ title, type }) =>
    matchesTitleSearch(title ?? untitledTitle(type), query.search, locale),
  );
  const untranslated = translationLanguage
    ? searched.filter(isUntranslated(languages))
    : [];
  const rowsWith = (listFilter: TModuleListFilter) =>
    listFilter === MODULE_LIST_FILTER.UNTRANSLATED
      ? untranslated
      : searched.filter(
          (row) =>
            listFilter === MODULE_LIST_FILTER.ALL ||
            moduleUsage(row.uses) === listFilter,
        );
  const shown = rowsWith(filter);

  return {
    groups: groupModuleTypesByKind(shown.map(({ type }) => type)).map(
      ({ kind, types }) => ({
        kind,
        rows: shown.filter(({ type }) => isOneOf(types, type)),
      }),
    ),
    filter,
    counts: mapToObj(values(MODULE_LIST_FILTER), (listFilter) => [
      listFilter,
      rowsWith(listFilter).length,
    ]),
    sectionTotal: rows.length,
    translationLanguage,
    isMultilingual: languages.isMultilingual,
  };
};
