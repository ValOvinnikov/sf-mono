import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import {
  AUDIT_ACTION,
  AUDIT_TARGET_TYPE,
  type TAuditAction,
} from '@shinefold/config';
import type {
  TPublishedContentDocument,
  TWrittenRedirect,
} from '@shinefold/db/queries/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';

type TPublishedContent = {
  rootId: string;
  documents: readonly TPublishedContentDocument[];
  redirects: readonly TWrittenRedirect[];
};

export const recordContentAuditEvent = (
  tenantId: string,
  action: TAuditAction,
  details: Record<string, unknown>,
): Promise<void> =>
  recordAuditEvent({
    logEvent: CONTENT_EDITOR_LOG.AUDIT_FAILED,
    action,
    targetType: AUDIT_TARGET_TYPE.CONTENT,
    targetId: tenantId,
    details,
  });

export const recordContentPublished = async (
  tenantId: string,
  { rootId, documents, redirects }: TPublishedContent,
): Promise<void> => {
  const redirectsCreated = redirects.filter(
    ({ before, after }) => isUndefined(before) && !isUndefined(after),
  ).length;

  await Promise.all(
    documents.map(({ id, before, after }) =>
      recordContentAuditEvent(tenantId, AUDIT_ACTION.CONTENT_PUBLISHED, {
        documentId: id,
        documentType: after._type,
        isFirstPublish: isUndefined(before),
        ...(id === rootId && redirectsCreated > 0 ? { redirectsCreated } : {}),
      }),
    ),
  );
};
