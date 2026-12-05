'use client';

import { FormField } from '@platform/components/shared/form-field';
import { OptionSelect } from '@platform/components/shared/option-select';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import {
  CONTENT_LIST_FILTER_CONTROL,
  type TContentListFilterControl,
} from '@platform/constants/content-list';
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
  control?: TContentListFilterControl;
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
  const choose = (next: TValue) =>
    navigate({ filter: next }, () => setOptimisticValue(next));

  if (filter.control === CONTENT_LIST_FILTER_CONTROL.SELECT) {
    return (
      <FormField label={filter.label}>
        <OptionSelect<TValue>
          options={filter.options}
          value={value}
          onChange={choose}
        />
      </FormField>
    );
  }

  return (
    <SegmentedControl<TValue>
      aria={{ label: filter.label }}
      options={filter.options}
      value={value}
      onChange={choose}
      layout={SEGMENTED_LAYOUT.STRIP}
    />
  );
};
