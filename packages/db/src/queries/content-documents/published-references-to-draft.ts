import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TWrittenDocument } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { and, eq, type SQL, sql } from 'drizzle-orm';

export function copyPublishedReferencesToDraft(
  written: TWrittenDocument,
  condition?: SQL,
) {
  const db = getDb();

  return db
    .insert(contentReferences)
    .select(
      db
        .select({
          tenantId: contentReferences.tenantId,
          fromId: contentReferences.fromId,
          toId: contentReferences.toId,
          copy: castTo(contentReferences.copy, sql`${CONTENT_COPY.DRAFT}`),
        })
        .from(contentReferences)
        .innerJoin(
          written,
          and(
            eq(written.tenantId, contentReferences.tenantId),
            eq(written.id, contentReferences.fromId),
          ),
        )
        .where(
          and(eq(contentReferences.copy, CONTENT_COPY.PUBLISHED), condition),
        ),
    )
    .onConflictDoNothing()
    .returning({ toId: contentReferences.toId });
}
