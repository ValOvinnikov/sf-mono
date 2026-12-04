import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { STARTER_DOCUMENT_ID_PREFIX } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export type TSampleBadgeProps = {
  documentId: string;
};

export const SampleBadge = ({ documentId }: TSampleBadgeProps) => {
  const t = useTranslations('contentList');

  if (!documentId.startsWith(STARTER_DOCUMENT_ID_PREFIX)) {
    return null;
  }

  return (
    <StatusBadge tone={BADGE_TONE.BRAND} hasDot={false}>
      {t('sample')}
    </StatusBadge>
  );
};
