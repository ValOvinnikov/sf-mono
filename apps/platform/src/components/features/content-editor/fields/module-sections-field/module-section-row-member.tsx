import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import type { TListRowMember } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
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
    moduleType,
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
    glyph: moduleType && (
      <ModuleTypeGlyph type={moduleType} size={CONTENT_GLYPH_SIZE.ROW} />
    ),
    detail: useCount > 0 ? undefined : kindName,
    badge: !problem && useCount > 0 ? usedOn : undefined,
    problem,
    isProblemWarning: true,
    status: status && isOneOf(UNPUBLISHED_STATUSES, status) && (
      <ContentStatusBadge status={status} />
    ),
  };
};
