'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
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
} as const satisfies Record<
  TContentDocumentStatus,
  TStatusBadgeVariants['tone']
>;

export const DocumentStatusBadge = ({
  loadedStatus,
}: {
  loadedStatus: TContentDocumentStatus;
}) => {
  const {
    draftSave: { savedAt },
  } = useContentDocumentForm();
  const t = useTranslations('contentEditor');
  const status =
    savedAt && loadedStatus === CONTENT_DOCUMENT_STATUS.PUBLISHED
      ? CONTENT_DOCUMENT_STATUS.CHANGED
      : loadedStatus;

  return (
    <StatusBadge tone={STATUS_TONE[status]}>
      {t(`status.${status}`)}
    </StatusBadge>
  );
};
