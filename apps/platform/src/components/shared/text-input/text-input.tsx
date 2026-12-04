'use client';

import { Input } from '@base-ui/react/input';
import { useFormFieldControl } from '@platform/components/shared/form-field';
import type { TControlAria } from '@shinefold/config';
import type { Ref } from 'react';

import {
  textInputVariants,
  type TTextInputVariants,
} from './text-input-variants';

export type TTextInputProps = {
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  isReadOnly?: TTextInputVariants['isReadOnly'];
  aria?: Pick<TControlAria, 'label'>;
  className?: string;
  ref?: Ref<HTMLInputElement>;
};

export const TextInput = ({
  value,
  onChange,
  type,
  placeholder,
  isReadOnly,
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
      aria-label={aria?.label}
      lang={lang}
      aria-describedby={describedBy}
      aria-disabled={isLocked || undefined}
      className={({ disabled }) =>
        textInputVariants({
          appearance,
          isDisabled: disabled,
          isReadOnly: isInert,
          class: className,
        })
      }
    />
  );
};
