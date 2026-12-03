import { ScheduledOn } from '@platform/components/features/content-editor/content-status-badge/components/scheduled-on/scheduled-on';
import { StatusBadge } from '@platform/components/shared/status-badge';
import type { TStatusBadgeVariants } from '@platform/components/shared/status-badge/status-badge-variants';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { useTranslations } from 'next-intl';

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
  const isScheduled =
    status === CONTENT_DOCUMENT_STATUS.SCHEDULED && publishedAt;

  return (
    <StatusBadge tone={STATUS_TONE[status]}>
      {isScheduled ? (
        <ScheduledOn publishedAt={publishedAt} />
      ) : (
        t(`status.${status}`)
      )}
    </StatusBadge>
  );
};
