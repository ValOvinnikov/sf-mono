import type { TContentListFilter } from '@platform/components/features/content-editor/content-list-filter';
import {
  MODULE_LIST_FILTER,
  MODULE_USAGE,
  type TModuleListFilter,
} from '@platform/constants/module-list';
import { useTranslations } from 'next-intl';
import { values } from 'remeda';

export const useModuleListFilterOptions = (
  counts: Record<TModuleListFilter, number>,
  hasTranslationFilter: boolean,
): TContentListFilter<TModuleListFilter>['options'] => {
  const t = useTranslations('moduleList');
  const tList = useTranslations('contentList');
  const { UNTRANSLATED } = MODULE_LIST_FILTER;
  const usageOptions = values(MODULE_USAGE).map((value) => ({
    value,
    label: t(`usage.${value}`, { count: counts[value] }),
  }));

  return hasTranslationFilter
    ? [
        ...usageOptions,
        {
          value: UNTRANSLATED,
          label: tList(`status.${UNTRANSLATED}`, {
            count: counts[UNTRANSLATED],
          }),
        },
      ]
    : usageOptions;
};
