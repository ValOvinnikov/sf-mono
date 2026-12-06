import 'server-only';

import { AUDIT_ACTION } from '@shinefold/config';
import type { TContentDocumentTrashChange } from '@shinefold/db/queries/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';

import { recordContentAuditEvent } from './record-content-audit-event';

export const recordContentTrashed = (
  tenantId: string,
  documentId: string,
  { type, published }: TContentDocumentTrashChange,
): Promise<void> =>
  recordContentAuditEvent(tenantId, AUDIT_ACTION.CONTENT_TRASHED, {
    documentId,
    documentType: type,
    wasPublished: !isUndefined(published),
  });

export const recordContentDeletedForever = (
  tenantId: string,
  documentId: string,
  documentType: string,
): Promise<void> =>
  recordContentAuditEvent(tenantId, AUDIT_ACTION.CONTENT_DELETED_FOREVER, {
    documentId,
    documentType,
  });
