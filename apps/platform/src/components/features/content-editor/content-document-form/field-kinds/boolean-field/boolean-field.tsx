'use client';

import { FieldNotes } from '@platform/components/features/content-editor/content-document-form/components/field-notes/field-notes';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { RevealingSwitchField } from '@platform/components/features/content-editor/fields/revealing-switch-field/revealing-switch-field';
import { SettingRow } from '@platform/components/shared/setting-row';
import { Switch } from '@platform/components/shared/switch';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const BooleanField = ({
  value,
  onChange,
  copy: { label, hint, error, warning },
  access: { isReadOnly, lockReason, describedBy },
  dependentFields,
}: TFieldKindProps) => {
  const t = useTranslations('contentDocumentForm');
  const isOn = value === true;

  const renderSwitch = (controls?: TMaybeUndefined<string>) => (
    <SettingRow
      label={label}
      description={hint}
      error={error}
      status={<FieldNotes warning={warning} lockReason={lockReason} />}
    >
      <Switch
        aria={{ label, describedBy, controls }}
        isChecked={isOn && !lockReason}
        onCheckedChange={onChange}
        isLocked={isReadOnly || Boolean(lockReason)}
        labels={{ on: t('switchOn'), off: t('switchOff') }}
      />
    </SettingRow>
  );

  return dependentFields ? (
    <RevealingSwitchField isOn={isOn} renderSwitch={renderSwitch}>
      {dependentFields}
    </RevealingSwitchField>
  ) : (
    renderSwitch()
  );
};
