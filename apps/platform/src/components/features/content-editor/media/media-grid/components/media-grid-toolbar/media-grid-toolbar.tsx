'use client';

import { FormField } from '@platform/components/shared/form-field';
import { OptionSelect } from '@platform/components/shared/option-select';
import { Spinner } from '@platform/components/shared/spinner';
import { TextInput } from '@platform/components/shared/text-input';
import { MEDIA_SORT, type TMediaSort } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { mediaGridToolbarVariants } from './media-grid-toolbar-variants';

export type TMediaGridToolbarProps = {
  search: string;
  sort: TMediaSort;
  isPending: boolean;
  onSearch: (search: string) => void;
  onSort: (sort: TMediaSort) => void;
};

export const MediaGridToolbar = ({
  search,
  sort,
  isPending,
  onSearch,
  onSort,
}: TMediaGridToolbarProps) => {
  const t = useTranslations('contentEditor.media');
  const [value, setValue] = useState(search);
  const {
    root,
    search: searchClass,
    sort: sortClass,
    spinner,
  } = mediaGridToolbarVariants();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <div className={root()}>
      <form role="search" className={searchClass()} onSubmit={handleSubmit}>
        <FormField label={t('search')}>
          <TextInput type="search" value={value} onChange={setValue} />
        </FormField>
      </form>
      <div className={sortClass()}>
        <FormField label={t('sort')}>
          <OptionSelect
            options={Object.values(MEDIA_SORT).map((option) => ({
              value: option,
              label: t(`sorts.${option}`),
            }))}
            value={sort}
            onChange={onSort}
          />
        </FormField>
      </div>
      {isPending && <Spinner label={t('updating')} className={spinner()} />}
    </div>
  );
};
