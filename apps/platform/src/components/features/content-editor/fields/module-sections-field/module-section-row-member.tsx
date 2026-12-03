import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import type { TListRowMember } from '@platform/components/features/content-editor/fields/sortable-list-field';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';

import type { TModuleSection } from './module-section';

const UNPUBLISHED_STATUSES = [
  CONTENT_DOCUMENT_STATUS.DRAFT,
  CONTENT_DOCUMENT_STATUS.CHANGED,
];

export const moduleSectionRowMember = (
  {
    key,
    title,
    kindName,
    useCount,
    problem,
    status: storedStatus,
  }: TModuleSection,
  usedOn: string,
  editedStatus: TMaybeUndefined<TContentDocumentStatus>,
): TListRowMember => {
  const status = editedStatus ?? storedStatus;

  return {
    key,
    title,
    detail: useCount > 0 ? undefined : kindName,
    badge: !problem && useCount > 0 ? usedOn : undefined,
    problem,
    isProblemWarning: true,
    status: status && isOneOf(UNPUBLISHED_STATUSES, status) && (
      <ContentStatusBadge status={status} />
    ),
  };
};
