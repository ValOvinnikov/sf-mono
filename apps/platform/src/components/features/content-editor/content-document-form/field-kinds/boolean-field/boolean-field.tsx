'use client';

import { FieldNotes } from '@platform/components/features/content-editor/content-document-form/components/field-notes/field-notes';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { SettingRow } from '@platform/components/shared/setting-row';
import { Switch } from '@platform/components/shared/switch';
import { useTranslations } from 'next-intl';

export const BooleanField = ({
  value,
  onChange,
  copy: { label, hint, error, warning },
  access: { isReadOnly, lockReason, describedBy },
}: TFieldKindProps) => {
  const t = useTranslations('contentDocumentForm');

  return (
    <SettingRow
      label={label}
      description={hint}
      error={error}
      status={<FieldNotes warning={warning} lockReason={lockReason} />}
    >
      <Switch
        aria={{ label, describedBy }}
        isChecked={value === true}
        onCheckedChange={onChange}
        isLocked={isReadOnly || Boolean(lockReason)}
        labels={{ on: t('switchOn'), off: t('switchOff') }}
      />
    </SettingRow>
  );
};
