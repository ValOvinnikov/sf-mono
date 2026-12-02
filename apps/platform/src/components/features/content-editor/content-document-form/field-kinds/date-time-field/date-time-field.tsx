'use client';

import { Field } from '@base-ui/react/field';
import { Fieldset } from '@base-ui/react/fieldset';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import {
  EMPTY_LOCAL_DATE_TIME,
  toLocalDateTime,
  toStoredDateTime,
} from '@platform/utils/local-date-time/local-date-time';
import { useTimeZone } from '@platform/utils/use-time-zone/use-time-zone';
import { CONTENT_RULE, SIZE } from '@shinefold/config/constants';
import type { TField } from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { dateTimeFieldVariants } from './date-time-field-variants';

const isRequiredField = ({ rules = [] }: TField) =>
  rules.some(
    (rule) => !('lookup' in rule) && rule.code === CONTENT_RULE.REQUIRED,
  );

export const DateTimeField = ({
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const t = useTranslations('contentDocumentForm');
  const timeZone = useTimeZone();
  const [draftTime, setDraftTime] = useState('');
  const { label, hint, error } = copy;
  const { isReadOnly, lockReason } = access;
  const { date, time: storedTime } = timeZone
    ? toLocalDateTime(value)
    : EMPTY_LOCAL_DATE_TIME;
  const hasDate = hasLength(date);
  const time = hasDate ? storedTime : draftTime;
  const isInert = isReadOnly || Boolean(lockReason);
  const canClear = hasDate && !isInert && !isRequiredField(field);
  const hintText = [hint, timeZone && t('timeZoneHint', { zone: timeZone })]
    .filter(Boolean)
    .join(' ');
  const { root, legend, input } = dateTimeFieldVariants();

  const changeTime = (nextTime: string) =>
    hasDate
      ? onChange(toStoredDateTime({ date, time: nextTime }))
      : setDraftTime(nextTime);

  const clear = () => {
    setDraftTime('');
    onChange(undefined);
  };

  return (
    <FormField
      {...toFormFieldProps(copy, access, true)}
      hint={hintText}
      actions={
        canClear && (
          <Button variant={BUTTON_VARIANT.GHOST} size={SIZE.XS} onClick={clear}>
            {t('clear')}
          </Button>
        )
      }
    >
      <Fieldset.Root className={root()}>
        <Fieldset.Legend className={legend()}>{label}</Fieldset.Legend>
        <Field.Root invalid={Boolean(error)}>
          <TextInput
            type={TEXT_INPUT_TYPE.DATE}
            value={date}
            onChange={(nextDate) =>
              onChange(toStoredDateTime({ date: nextDate, time }))
            }
            isReadOnly={isReadOnly}
            aria={{ label: t('dateLabel') }}
            className={input()}
          />
        </Field.Root>
        <Field.Root invalid={Boolean(error)}>
          <TextInput
            type={TEXT_INPUT_TYPE.TIME}
            value={time}
            onChange={changeTime}
            isReadOnly={isReadOnly}
            aria={{ label: t('timeLabel') }}
            className={input()}
          />
        </Field.Root>
      </Fieldset.Root>
    </FormField>
  );
};
