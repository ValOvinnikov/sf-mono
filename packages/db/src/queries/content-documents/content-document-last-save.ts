import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { liveDocument } from '@shinefold/db/queries/content-documents/live-document';
import {
  readUserNameOrEmail,
  userLabelColumns,
} from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import { users } from '@shinefold/db/schema/auth';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, type SQL } from 'drizzle-orm';

export type TContentDocumentLastSave = {
  revision: number;
  updatedAt: Date;
  updatedByName: TMaybeUndefined<string>;
};

export function liveDocumentAtRevision(
  tenantId: string,
  id: string,
  revision: number,
): TMaybeUndefined<SQL> {
  return and(
    liveDocument(tenantId, id),
    eq(contentDocuments.revision, revision),
  );
}

export async function findContentDocumentLastSave(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentDocumentLastSave>> {
  const [row] = await getDb()
    .select({
      revision: contentDocuments.revision,
      updatedAt: contentDocuments.updatedAt,
      updatedBy: userLabelColumns,
    })
    .from(contentDocuments)
    .leftJoin(users, eq(contentDocuments.updatedBy, users.id))
    .where(liveDocument(tenantId, id));
  if (!row) return undefined;

  const { revision, updatedAt, updatedBy } = row;

  return {
    revision,
    updatedAt,
    updatedByName: readUserNameOrEmail(updatedBy) ?? undefined,
  };
}

export async function findMovedContentDocumentLastSave(
  tenantId: string,
  id: string,
  revision: number,
): Promise<TMaybeUndefined<TContentDocumentLastSave>> {
  const lastSave = await findContentDocumentLastSave(tenantId, id);

  return lastSave?.revision === revision ? undefined : lastSave;
}
