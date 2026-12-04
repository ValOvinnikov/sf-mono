import type { TContentFieldLock } from '@platform/constants/content-editor';
import {
  MODULE_USAGE,
  type TModuleUsage,
} from '@platform/constants/module-list';
import type { TModuleUses } from '@platform/server/content-editor/module-uses';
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

export type TModuleListGroup = {
  kind: TContentModuleKind;
  rows: TModuleListRow[];
};

export type TModuleListPage = {
  groups: TModuleListGroup[];
  usage: TModuleUsage;
  counts: Record<TModuleUsage, number>;
  sectionTotal: number;
  isMultilingual: boolean;
};

type TModuleListScope = {
  locale: TLocaleIsoCode;
  untitledTitle: (type: string) => string;
  isMultilingual: boolean;
};

export const moduleUsage = ({ pages, templates }: TModuleUses) => {
  if (hasArrayGotMultipleItems(pages)) return MODULE_USAGE.SEVERAL;

  return hasArrayGotItems(pages) || hasArrayGotItems(templates)
    ? MODULE_USAGE.ONE
    : MODULE_USAGE.NONE;
};

const hasUsage = (usage: TModuleUsage) => (row: TModuleListRow) =>
  usage === MODULE_USAGE.ALL || moduleUsage(row.uses) === usage;

export const toModuleListPage = (
  rows: readonly TModuleListRow[],
  { usage, search }: TModuleListQuery,
  { locale, untitledTitle, isMultilingual }: TModuleListScope,
): TModuleListPage => {
  const searched = rows.filter(({ title, type }) =>
    matchesTitleSearch(title ?? untitledTitle(type), search, locale),
  );
  const shown = searched.filter(hasUsage(usage));

  return {
    groups: groupModuleTypesByKind(shown.map(({ type }) => type)).map(
      ({ kind, types }) => ({
        kind,
        rows: shown.filter(({ type }) => isOneOf(types, type)),
      }),
    ),
    usage,
    counts: mapToObj(values(MODULE_USAGE), (filterUsage) => [
      filterUsage,
      searched.filter(hasUsage(filterUsage)).length,
    ]),
    sectionTotal: rows.length,
    isMultilingual,
  };
};
