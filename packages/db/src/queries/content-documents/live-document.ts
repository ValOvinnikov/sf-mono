import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, type AnyColumn, eq, isNull } from 'drizzle-orm';

export function liveDocument(
  tenantId: string | AnyColumn,
  id: string | AnyColumn,
) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.id, id),
    isNull(contentDocuments.deletedAt),
  );
}

export function liveDocumentOfType(
  tenantId: string | AnyColumn,
  id: string | AnyColumn,
  type: string,
) {
  return and(liveDocument(tenantId, id), eq(contentDocuments.type, type));
}
