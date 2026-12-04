'use client';

import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { LockedReason } from '@platform/components/shared/locked-reason';
import { SettingRow } from '@platform/components/shared/setting-row';
import { Switch } from '@platform/components/shared/switch';
import type { TGuideSwitchField } from '@platform/constants/guide';
import { useTranslations } from 'next-intl';

export type TGuideSettingRowProps = {
  switches: TGuideSwitches;
  page: TGuideDraftPage;
  field: TGuideSwitchField;
  label: string;
  hint: string;
  isInverted?: boolean;
};

export const GuideSettingRow = ({
  switches: { valueOf, lockReasonOf, change, isReadOnly },
  page,
  field,
  label,
  hint,
  isInverted = false,
}: TGuideSettingRowProps) => {
  const t = useTranslations('contentDocumentForm');
  const lockReason = lockReasonOf(page);

  return (
    <SettingRow
      label={label}
      description={hint}
      status={lockReason && <LockedReason>{lockReason}</LockedReason>}
    >
      <Switch
        aria={{ label }}
        isChecked={valueOf(page, field) !== isInverted}
        onCheckedChange={(checked) =>
          change(page, field, checked !== isInverted)
        }
        isLocked={isReadOnly || Boolean(lockReason)}
        labels={{ on: t('switchOn'), off: t('switchOff') }}
      />
    </SettingRow>
  );
};
