import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { sql } from 'drizzle-orm';
import type { TypedQueryBuilder } from 'drizzle-orm/query-builders/query-builder';

import {
  contentDocumentReferenceCtes,
  type TReferenceWrite,
  type TWrittenDocumentColumns,
} from './content-document-reference-ctes';

// One statement, because `neon-http` has no transactions: a document and its reference rows are written together or not at all.
export async function writeContentDocumentWithReferences(
  write: TypedQueryBuilder<TWrittenDocumentColumns>,
  document: TContentDocument,
  referenceWrite: TReferenceWrite,
): Promise<TMaybeUndefined<{ revision: number }>> {
  const db = getDb();
  const written = db.$with('written').as(write);
  const raisedVersions = referenceWrite.isContentVersionRaised
    ? [
        db
          .$with('raised_content_version')
          .as(
            raiseContentVersionWhere(
              sql`(${db.select({ tenantId: written.tenantId }).from(written)})`,
            ),
          ),
      ]
    : [];

  const [row] = await db
    .with(
      written,
      ...contentDocumentReferenceCtes(written, [document], referenceWrite),
      ...raisedVersions,
    )
    .select({ revision: written.revision })
    .from(written);

  return row;
}
