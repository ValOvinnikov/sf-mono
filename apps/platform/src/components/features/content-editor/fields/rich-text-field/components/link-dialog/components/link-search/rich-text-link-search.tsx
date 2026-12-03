'use client';

import { Combobox } from '@base-ui/react/combobox';
import { Spinner } from '@platform/components/shared/spinner';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { richTextLinkSearchVariants } from './rich-text-link-search-variants';

type TLinkSearchResults<TItem> = {
  items: readonly TItem[];
  isLoading: boolean;
  isFailed: boolean;
};

type TLinkSearchCopy = {
  placeholder: string;
  noMatch: (search: string) => string;
};

export type TRichTextLinkSearchProps<TItem extends { id: string }> = {
  results: TLinkSearchResults<TItem>;
  value: TMaybeNull<TItem>;
  onChange: (item: TMaybeNull<TItem>) => void;
  toLabel: (item: TItem) => string;
  renderItem: (item: TItem) => ReactNode;
  copy: TLinkSearchCopy;
};

export const RichTextLinkSearch = <TItem extends { id: string }>({
  results: { items, isLoading, isFailed },
  value,
  onChange,
  toLabel,
  renderItem,
  copy: { placeholder, noMatch },
}: TRichTextLinkSearchProps<TItem>) => {
  const t = useTranslations('contentDocumentForm.reference');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { root, input, list, status, empty, item } =
    richTextLinkSearchVariants();

  useEffect(() => inputRef.current?.focus(), []);

  const emptyMessage = isFailed
    ? t('loadFailed')
    : hasLength(query) && noMatch(query);

  return (
    <Combobox.Root<TItem>
      items={[...items]}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={toLabel}
      isItemEqualToValue={(candidate, chosen) => candidate.id === chosen.id}
      inputValue={query}
      onInputValueChange={setQuery}
      inline={true}
      open={true}
    >
      <div className={root()}>
        <Combobox.Input
          ref={inputRef}
          placeholder={placeholder}
          aria-label={placeholder}
          className={input()}
        />
        {isLoading ? (
          <Spinner label={t('loading')} hasLabel={true} className={status()} />
        ) : (
          <Combobox.Empty className={empty()}>{emptyMessage}</Combobox.Empty>
        )}
        <Combobox.List className={list()}>
          {(option: TItem) => (
            <Combobox.Item key={option.id} value={option} className={item()}>
              {renderItem(option)}
            </Combobox.Item>
          )}
        </Combobox.List>
      </div>
    </Combobox.Root>
  );
};
