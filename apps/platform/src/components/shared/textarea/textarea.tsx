'use client';

import { Field } from '@base-ui/react/field';
import { useFormFieldControl } from '@platform/components/shared/form-field';
import {
  textInputVariants,
  type TTextInputVariants,
} from '@platform/components/shared/text-input/text-input-variants';
import type { IWithClassName } from '@shinefold/config/types';

export type TTextareaProps = IWithClassName & {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  isReadOnly?: TTextInputVariants['isReadOnly'];
  tint?: TTextInputVariants['tint'];
};

export const Textarea = ({
  value,
  onChange,
  placeholder,
  rows,
  isReadOnly,
  tint,
  className,
}: TTextareaProps) => {
  const { id, describedBy, lang } = useFormFieldControl();

  return (
    <Field.Control
      render={<textarea rows={rows} />}
      id={id}
      placeholder={placeholder}
      readOnly={Boolean(isReadOnly)}
      value={value}
      onValueChange={(nextValue) => onChange(nextValue)}
      lang={lang}
      aria-describedby={describedBy}
      className={({ disabled }) =>
        textInputVariants({
          isMultiline: true,
          isDisabled: disabled,
          isReadOnly,
          tint,
          class: className,
        })
      }
    />
  );
};
