'use client';

import { Input } from '@base-ui/react/input';
import { useFormFieldControl } from '@platform/components/shared/form-field';
import type { TControlAria } from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';
import type { ClipboardEvent, KeyboardEvent, Ref } from 'react';

import {
  textInputVariants,
  type TTextInputVariants,
} from './text-input-variants';

export type TTextInputProps = IWithClassName & {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste?: (event: ClipboardEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  isReadOnly?: TTextInputVariants['isReadOnly'];
  tint?: TTextInputVariants['tint'];
  aria?: Pick<TControlAria, 'label'>;
  ref?: Ref<HTMLInputElement>;
};

export const TextInput = ({
  value,
  onChange,
  onKeyDown,
  onPaste,
  type,
  placeholder,
  isReadOnly,
  tint,
  aria,
  className,
  ref,
}: TTextInputProps) => {
  const { id, describedBy, appearance, isLocked, lang } = useFormFieldControl();
  const isInert = Boolean(isReadOnly || isLocked);

  return (
    <Input
      ref={ref}
      id={id}
      type={type}
      placeholder={placeholder}
      readOnly={isInert}
      value={value}
      onValueChange={(nextValue) => onChange(nextValue)}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      aria-label={aria?.label}
      lang={lang}
      aria-describedby={describedBy}
      aria-disabled={isLocked || undefined}
      className={({ disabled }) =>
        textInputVariants({
          appearance,
          isDisabled: disabled,
          isReadOnly: isInert,
          tint,
          class: className,
        })
      }
    />
  );
};
