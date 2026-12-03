import { StatusBadge } from '@platform/components/shared/status-badge';
import type { TStatusBadgeVariants } from '@platform/components/shared/status-badge/status-badge-variants';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { DAY_MONTH_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { useFormatter, useTranslations } from 'next-intl';

const STATUS_TONE = {
  [CONTENT_DOCUMENT_STATUS.DRAFT]: BADGE_TONE.NEUTRAL,
  [CONTENT_DOCUMENT_STATUS.PUBLISHED]: BADGE_TONE.OK,
  [CONTENT_DOCUMENT_STATUS.CHANGED]: BADGE_TONE.WARN,
  [CONTENT_DOCUMENT_STATUS.SCHEDULED]: BADGE_TONE.SCHEDULED,
} as const satisfies Record<
  TContentDocumentStatus,
  TStatusBadgeVariants['tone']
>;

export type TContentStatusBadgeProps = {
  status: TContentDocumentStatus;
  publishedAt?: Date;
};

export const ContentStatusBadge = ({
  status,
  publishedAt,
}: TContentStatusBadgeProps) => {
  const t = useTranslations('contentEditor');
  const format = useFormatter();
  const isScheduled =
    status === CONTENT_DOCUMENT_STATUS.SCHEDULED && publishedAt;

  return (
    <StatusBadge tone={STATUS_TONE[status]}>
      {isScheduled
        ? t('scheduledOn', {
            date: format.dateTime(publishedAt, DAY_MONTH_SHORT_UTC),
          })
        : t(`status.${status}`)}
    </StatusBadge>
  );
};
