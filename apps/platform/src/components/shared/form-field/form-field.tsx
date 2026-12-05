'use client';

import { Field } from '@base-ui/react/field';
import { FieldLabel } from '@platform/components/shared/field-label';
import { textVariants } from '@platform/components/shared/text/text-variants';
import {
  FIELD_APPEARANCE,
  type TFieldAppearance,
} from '@platform/constants/field-appearance';
import type { TFocusRingGround } from '@platform/constants/focus-ring';
import {
  FORM_FIELD_SLOT,
  HIDDEN_FIELD_LABEL_TEST_ID,
} from '@platform/constants/form-field';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { ReactNode } from 'react';

import { FormFieldControlProvider } from './form-field-control-provider';
import { formFieldVariants } from './form-field-variants';

type TFormFieldControl = {
  id?: string;
  isDisabled?: boolean;
  isLocked?: boolean;
  describedBy?: string;
  hasOwnAccessibleName?: boolean;
  isLabelHidden?: boolean;
  isHintHidden?: boolean;
  appearance?: TFieldAppearance;
  insetFocusRingGround?: TFocusRingGround;
  lang?: TLocaleBcp47Tag;
};

export type TFormFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  footer?: ReactNode;
  actions?: ReactNode;
  control?: TFormFieldControl;
};

export const FormField = ({
  label,
  hint,
  error,
  children,
  footer,
  actions,
  control = {},
}: TFormFieldProps) => {
  const {
    id,
    isDisabled = false,
    isLocked,
    describedBy,
    hasOwnAccessibleName,
    isLabelHidden = false,
    isHintHidden = false,
    appearance = FIELD_APPEARANCE.DEFAULT,
    lang,
  } = control;
  const {
    root,
    header,
    label: labelSlot,
    hint: hintSlot,
    error: errorSlot,
  } = formFieldVariants({
    appearance,
    isLabelHidden,
    isHintHidden,
    isHeaderHidden: isLabelHidden && !actions,
  });
  const isHintBelow = appearance === FIELD_APPEARANCE.WIZARD;
  const hintNode = hint && (
    <Field.Description
      className={textVariants({ variant: 'hint', class: hintSlot() })}
    >
      {hint}
    </Field.Description>
  );

  return (
    <Field.Root
      data-slot={FORM_FIELD_SLOT}
      className={root()}
      invalid={Boolean(error)}
      disabled={isDisabled}
    >
      <div
        className={header()}
        data-testid={isLabelHidden ? HIDDEN_FIELD_LABEL_TEST_ID : undefined}
      >
        {hasOwnAccessibleName ? (
          <span className={labelSlot()}>{label}</span>
        ) : (
          <FieldLabel className={labelSlot()}>{label}</FieldLabel>
        )}
        {actions}
      </div>
      {!isHintBelow && hintNode}
      <FormFieldControlProvider
        id={id}
        describedBy={describedBy}
        appearance={appearance}
        isLocked={isLocked}
        lang={lang}
      >
        {children}
      </FormFieldControlProvider>
      {isHintBelow && hintNode}
      {error && (
        <Field.Error match={true} className={errorSlot()}>
          {error}
        </Field.Error>
      )}
      {footer}
    </Field.Root>
  );
};
