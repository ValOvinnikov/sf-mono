import type { TMaybeNull } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  parseJsonText,
  titleByType,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { trashedDocuments } from '@shinefold/db/queries/content-documents/content-document-trash';
import {
  readUserNameOrEmail,
  userLabelColumns,
} from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import { users } from '@shinefold/db/schema/auth';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { desc, eq, sql } from 'drizzle-orm';

export type TTrashedContentDocument = {
  id: string;
  type: string;
  title: unknown;
  deletedAt: Date;
  deletedByName: TMaybeNull<string>;
};

export async function listTrashedContentDocuments(
  tenantId: string,
  titlePathByType: Record<string, string>,
): Promise<TTrashedContentDocument[]> {
  const rows = await getDb()
    .select({
      id: contentDocuments.id,
      type: contentDocuments.type,
      title: titleByType(titlePathByType).mapWith(parseJsonText),
      deletedAt: sql<Date>`${contentDocuments.deletedAt}`.mapWith(
        contentDocuments.deletedAt,
      ),
      deletedBy: userLabelColumns,
    })
    .from(contentDocuments)
    .leftJoin(users, eq(contentDocuments.deletedBy, users.id))
    .where(trashedDocuments(tenantId))
    .orderBy(desc(contentDocuments.deletedAt), contentDocuments.id);

  return rows.map(({ deletedBy, ...document }) => ({
    ...document,
    deletedByName: readUserNameOrEmail(deletedBy),
  }));
}
