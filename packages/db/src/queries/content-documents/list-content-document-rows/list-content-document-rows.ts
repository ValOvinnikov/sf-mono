import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { previewTitleColumn } from '@shinefold/db/queries/content-documents/content-document-title';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import {
  and,
  asc,
  eq,
  inArray,
  isNotNull,
  isNull,
  type SQL,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { isEmpty, keys } from 'remeda';

export type TContentDocumentListRow = {
  id: string;
  type: string;
  language: TMaybeUndefined<string>;
  title: unknown;
  hasDraft: boolean;
  hasPublished: boolean;
  updatedAt: Date;
  translationGroupId: TMaybeUndefined<string>;
};

const TRANSLATION_METADATA_TYPE = 'translation.metadata';

const translationGroups = alias(contentDocuments, 'translation_groups');

function translationGroupOf(tenantId: string): SQL<TMaybeNull<string>> {
  const groupMember = sql`jsonb_build_array(jsonb_build_object('value', jsonb_build_object('_ref', ${contentDocuments.id}::text)))`;

  return sql`(${getDb()
    .select({ id: translationGroups.id })
    .from(translationGroups)
    .where(
      and(
        eq(translationGroups.tenantId, tenantId),
        eq(translationGroups.type, TRANSLATION_METADATA_TYPE),
        isNull(translationGroups.deletedAt),
        sql`${currentCopy(translationGroups)} -> 'translations' @> ${groupMember}`,
      ),
    )
    .limit(1)})`;
}

export async function listContentDocumentRows(
  tenantId: string,
  titlePathByType: Record<string, string>,
): Promise<TContentDocumentListRow[]> {
  if (isEmpty(titlePathByType)) {
    return [];
  }

  const rows = await getDb()
    .select({
      id: contentDocuments.id,
      type: contentDocuments.type,
      language: contentDocuments.language,
      title: previewTitleColumn(titlePathByType),
      hasDraft: isNotNull(contentDocuments.draft).mapWith(Boolean),
      hasPublished: isNotNull(contentDocuments.published).mapWith(Boolean),
      updatedAt: contentDocuments.updatedAt,
      translationGroupId: translationGroupOf(tenantId),
    })
    .from(contentDocuments)
    .where(
      and(
        eq(contentDocuments.tenantId, tenantId),
        isNull(contentDocuments.deletedAt),
        inArray(contentDocuments.type, keys(titlePathByType)),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(({ language, translationGroupId, ...row }) => ({
    ...row,
    language: language ?? undefined,
    translationGroupId: translationGroupId ?? undefined,
  }));
}
