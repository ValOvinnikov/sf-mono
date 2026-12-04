'use client';

import { useEditorImages } from '@platform/components/features/content-editor/media/editor-images-provider';
import { listMediaAction } from '@platform/server/content/media/list-media-action';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { useEffect, useState } from 'react';

const FIRST_QUERY: TMediaListQuery = {
  search: '',
  sort: MEDIA_SORT.NEWEST,
  usage: MEDIA_USAGE.ALL,
  page: 1,
};

export const useMediaPickerListing = (isOpen: boolean) => {
  const { tenantId, pickerListing, keepPickerListing } = useEditorImages();
  const [query, setQuery] = useState(pickerListing?.query ?? FIRST_QUERY);
  const isPending = pickerListing?.query !== query;

  useEffect(() => {
    if (!isOpen || !isPending) return;

    let isCurrent = true;
    const { search, sort, usage, page } = query;
    void listMediaAction({ tenantId, search, sort, usage, page }).then(
      (result) => {
        if (isCurrent) keepPickerListing({ query, result });
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [isOpen, isPending, query, tenantId, keepPickerListing]);

  const changeQuery = (changes: Partial<TMediaListQuery>) =>
    setQuery((current) => ({ ...current, ...changes }));

  const reload = () => {
    keepPickerListing(undefined);
    setQuery((current) => ({ ...current }));
  };

  return { listing: pickerListing, query, isPending, changeQuery, reload };
};
