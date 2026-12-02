import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-last-save';
import {
  contentDocumentReferenceCtes,
  type TWrittenDocument,
  writtenDocumentColumns,
} from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { tenantDocumentsWithIds } from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { savedDraftColumns } from '@shinefold/db/queries/content-documents/save-content-document-draft/saved-draft-columns';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { insertSelectRow } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlJsonb } from '@shinefold/db/utils/sql-jsonb/sql-jsonb';
import { and, notExists, sql } from 'drizzle-orm';

const copiedModule = sql.identifier('copied_module');

function copiedModuleRecord(module: TContentDocument) {
  return {
    id: module._id,
    type: module._type,
    language: module.language ?? null,
    draft: module,
  };
}

function writtenRows(written: TWrittenDocument) {
  return getDb()
    .select({
      tenantId: written.tenantId,
      id: written.id,
      revision: written.revision,
    })
    .from(written);
}

// One statement, because `neon-http` has no transactions: the copies never exist without the page pointing at them.
export async function writeCopiedModules(
  tenantId: string,
  page: TContentDocument,
  revision: number,
  modules: readonly TContentDocument[],
  userId: string,
) {
  const db = getDb();
  const takenIds = db.$with('taken_ids').as(
    db
      .select({ id: contentDocuments.id })
      .from(contentDocuments)
      .where(
        tenantDocumentsWithIds(
          tenantId,
          modules.map(({ _id }) => _id),
        ),
      ),
  );
  const writtenPage = db.$with('written_page').as(
    db
      .update(contentDocuments)
      .set(savedDraftColumns(page, userId))
      .where(
        and(
          liveDocumentAtRevision(tenantId, page._id, revision),
          notExists(db.select().from(takenIds)),
        ),
      )
      .returning(writtenDocumentColumns),
  );
  const copiedModules = db.$with('copied_modules').as(
    db
      .insert(contentDocuments)
      .select(
        db
          .select(
            insertSelectRow(contentDocuments, {
              tenantId,
              id: sql`${copiedModule}.id`,
              type: sql`${copiedModule}.type`,
              language: sql`${copiedModule}.language`,
              draft: sql`${copiedModule}.draft`,
              updatedBy: userId,
            }),
          )
          .from(writtenPage)
          .crossJoin(
            sql`jsonb_to_recordset(${sqlJsonb(modules.map(copiedModuleRecord))}) as ${copiedModule}(id text, type text, language text, draft jsonb)`,
          ),
      )
      .returning(writtenDocumentColumns),
  );
  const written = db
    .$with('written')
    .as(writtenRows(writtenPage).unionAll(writtenRows(copiedModules)));

  const [row] = await db
    .with(
      takenIds,
      writtenPage,
      copiedModules,
      written,
      ...contentDocumentReferenceCtes(written, [page, ...modules], {
        copy: CONTENT_COPY.DRAFT,
        isDraftCleared: false,
      }),
    )
    .select({ revision: writtenPage.revision })
    .from(writtenPage);

  return row;
}
