'use client';

import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import { useContentLanguageTag } from '@platform/context/content-language-provider';
import {
  listHref,
  type TListFilterParam,
  type TListLocation,
} from '@platform/utils/content-list-query/content-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { type TransitionStartFunction, useOptimistic } from 'react';

export type TContentListFilter<TValue extends string> = TListFilterParam & {
  label: string;
  value: TValue;
  options: { value: TValue; label: string }[];
};

export type TContentListFilterProps<TValue extends string> = {
  filter: TContentListFilter<TValue>;
  listPath: string;
  location?: TListLocation;
  startTransition?: TransitionStartFunction;
};

export const ContentListFilter = <TValue extends string>({
  filter,
  listPath,
  location = { search: '' },
  startTransition,
}: TContentListFilterProps<TValue>) => {
  const contextLanguage = useContentLanguageTag();
  const { navigate } = useListNavigation(
    {
      ...location,
      language: location.language ?? contextLanguage,
      filter: filter.value,
    },
    (next) => listHref(listPath, filter, next),
    startTransition,
  );
  const [value, setOptimisticValue] = useOptimistic(filter.value);

  return (
    <SegmentedControl<TValue>
      aria={{ label: filter.label }}
      options={filter.options}
      value={value}
      onChange={(next) =>
        navigate({ filter: next }, () => setOptimisticValue(next))
      }
      layout={SEGMENTED_LAYOUT.STRIP}
    />
  );
};
