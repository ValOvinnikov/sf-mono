'use client';

import { FormField } from '@platform/components/shared/form-field';
import { ListSearch } from '@platform/components/shared/list-search';
import { OptionSelect } from '@platform/components/shared/option-select';
import { Spinner } from '@platform/components/shared/spinner';
import { MEDIA_SEARCH_INPUT_ID } from '@platform/constants/media';
import { MEDIA_SORT, type TMediaSort } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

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
  const {
    root,
    search: searchClass,
    sort: sortClass,
    spinner,
  } = mediaGridToolbarVariants();

  return (
    <div className={root()}>
      <div className={searchClass()}>
        <ListSearch
          inputId={MEDIA_SEARCH_INPUT_ID}
          label={t('searchLabel')}
          search={search}
          onSearch={onSearch}
        />
      </div>
      <div className={sortClass()}>
        <FormField label={t('sortLabel')}>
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
