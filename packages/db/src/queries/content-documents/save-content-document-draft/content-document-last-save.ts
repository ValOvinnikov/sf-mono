import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { users } from '@shinefold/db/schema/auth';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { decryptOptionalPersonalValue } from '@shinefold/db/utils/personal-data/personal-data';
import { and, eq, isNull } from 'drizzle-orm';

export type TContentDocumentLastSave = {
  revision: number;
  updatedAt: Date;
  updatedByName: TMaybeUndefined<string>;
};

export async function findContentDocumentLastSave(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentDocumentLastSave>> {
  const [row] = await getDb()
    .select({
      revision: contentDocuments.revision,
      updatedAt: contentDocuments.updatedAt,
      updatedByNameEncrypted: users.nameEncrypted,
    })
    .from(contentDocuments)
    .leftJoin(users, eq(contentDocuments.updatedBy, users.id))
    .where(
      and(
        eq(contentDocuments.tenantId, tenantId),
        eq(contentDocuments.id, id),
        isNull(contentDocuments.deletedAt),
      ),
    );
  if (!row) return undefined;

  const { revision, updatedAt, updatedByNameEncrypted } = row;

  return {
    revision,
    updatedAt,
    updatedByName:
      decryptOptionalPersonalValue(updatedByNameEncrypted) ?? undefined,
  };
}
