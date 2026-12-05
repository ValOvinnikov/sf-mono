import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { useTranslations } from 'next-intl';

export const AiSuggestedBadge = () => {
  const t = useTranslations('postEditor.aiAssist');

  return (
    <StatusBadge tone={BADGE_TONE.BRAND} hasDot={false}>
      {t('suggested')}
    </StatusBadge>
  );
};
