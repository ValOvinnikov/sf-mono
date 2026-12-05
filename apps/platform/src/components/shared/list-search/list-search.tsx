'use client';

import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { Icon } from '@platform/components/shared/icon';
import { TextInput } from '@platform/components/shared/text-input';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useRef, type FormEvent } from 'react';

import { listSearchVariants } from './list-search-variants';
import { useListSearch } from './use-list-search';

export type TListSearchProps = {
  inputId: string;
  label: string;
  hint?: string;
  placeholder?: string;
  search: string;
  onSearch: (search: string) => void;
  isLabelHidden?: boolean;
  hasSearchIcon?: boolean;
};

export const ListSearch = ({
  inputId,
  label,
  hint,
  placeholder,
  search,
  onSearch,
  isLabelHidden,
  hasSearchIcon = false,
}: TListSearchProps) => {
  const t = useTranslations('listSearch');
  const { value, change, submit, clear } = useListSearch(search, onSearch);
  const inputRef = useRef<HTMLInputElement>(null);
  const { root, control, icon, input, clearButton } = listSearchVariants({
    hasSearchIcon,
  });
  const clearLabel = t('clearLabel');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleClear = () => {
    clear();
    inputRef.current?.focus();
  };

  return (
    <form role={ARIA_ROLE.SEARCH} className={root()} onSubmit={handleSubmit}>
      <FormField
        label={label}
        hint={hint}
        control={{ id: inputId, isLabelHidden }}
      >
        <div className={control()}>
          {hasSearchIcon && (
            <Icon name={ICONS.SEARCH} size={ICON_SIZE.SM} className={icon()} />
          )}
          <TextInput
            ref={inputRef}
            type={TEXT_INPUT_TYPE.SEARCH}
            value={value}
            placeholder={placeholder}
            onChange={change}
            className={input()}
          />
          {value && (
            <Button
              variant={BUTTON_VARIANT.GHOST}
              size={SIZE.SM}
              onClick={handleClear}
              aria-label={clearLabel}
              className={clearButton()}
            >
              <Icon name={ICONS.X} />
            </Button>
          )}
        </div>
      </FormField>
    </form>
  );
};
