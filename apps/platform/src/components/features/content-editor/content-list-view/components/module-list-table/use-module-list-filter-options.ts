import type { TContentListFilterOption } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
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
): TContentListFilterOption<TModuleListFilter>[] => {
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
