import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, type AnyColumn, eq, isNull } from 'drizzle-orm';

export const PERSON_TYPE = 'person';

export function isLivePersonOfTenant(
  tenantId: string | AnyColumn,
  personId: string | AnyColumn,
) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.id, personId),
    eq(contentDocuments.type, PERSON_TYPE),
    isNull(contentDocuments.deletedAt),
  );
}
