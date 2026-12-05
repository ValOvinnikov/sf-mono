import { GrowthBadge } from '@platform/components/shared/growth-badge';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  CONTENT_FIELD_LOCK,
  type TContentFieldLock,
} from '@platform/constants/content-editor';
import {
  getModulePack,
  MODULE_PACK,
  type TModuleType,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TModulePlanBadgeProps = {
  type: TModuleType;
  lock: TMaybeUndefined<TContentFieldLock>;
};

export const ModulePlanBadge = ({ type, lock }: TModulePlanBadgeProps) => {
  const t = useTranslations('modulePicker');

  if (lock !== CONTENT_FIELD_LOCK.NOT_ON_PLAN) return null;

  return getModulePack(type) === MODULE_PACK.STARTER ? (
    <StatusBadge tone={BADGE_TONE.PLAN} hasDot={false}>
      {t('starter')}
    </StatusBadge>
  ) : (
    <GrowthBadge />
  );
};
