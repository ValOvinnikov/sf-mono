import type { TMaybeNull } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedDocuments } from '@shinefold/db/queries/content-documents/content-document-trash';
import { users } from '@shinefold/db/schema/auth';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { decryptOptionalPersonalValue } from '@shinefold/db/utils/personal-data/personal-data';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { desc, eq, sql } from 'drizzle-orm';

export type TTrashedContentDocument = {
  id: string;
  type: string;
  title: unknown;
  deletedAt: Date;
  deletedByName: TMaybeNull<string>;
};

function previewTitleColumn(previewTitlePaths: Record<string, string>) {
  const pathsByType = Object.entries(previewTitlePaths);
  if (!hasArrayGotItems(pathsByType)) return sql<unknown>`null`;

  const copy = sql`coalesce(${contentDocuments.draft}, ${contentDocuments.published})`;
  const titleByType = pathsByType.map(
    ([type, path]) =>
      sql`when ${type} then jsonb_path_query_first(${copy}, ('$.' || ${path})::jsonpath)`,
  );

  return sql<unknown>`case ${contentDocuments.type} ${sql.join(titleByType, sql` `)} end`;
}

export async function listTrashedContentDocuments(
  tenantId: string,
  previewTitlePaths: Record<string, string>,
): Promise<TTrashedContentDocument[]> {
  const rows = await getDb()
    .select({
      id: contentDocuments.id,
      type: contentDocuments.type,
      title: previewTitleColumn(previewTitlePaths),
      deletedAt: sql<Date>`${contentDocuments.deletedAt}`.mapWith(
        contentDocuments.deletedAt,
      ),
      deletedByNameEncrypted: users.nameEncrypted,
    })
    .from(contentDocuments)
    .leftJoin(users, eq(contentDocuments.deletedBy, users.id))
    .where(trashedDocuments(tenantId))
    .orderBy(desc(contentDocuments.deletedAt), contentDocuments.id);

  return rows.map(({ deletedByNameEncrypted, ...document }) => ({
    ...document,
    deletedByName: decryptOptionalPersonalValue(deletedByNameEncrypted),
  }));
}
