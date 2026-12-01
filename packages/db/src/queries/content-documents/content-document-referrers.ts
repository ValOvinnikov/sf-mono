import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { and, eq, inArray, isNull, ne, or } from 'drizzle-orm';

export const referringDocumentJoin = and(
  eq(contentDocuments.tenantId, contentReferences.tenantId),
  eq(contentDocuments.id, contentReferences.fromId),
);

export function referencesReadFromCopy(copy: TContentCopy) {
  const publishedReferences = eq(
    contentReferences.copy,
    CONTENT_COPY.PUBLISHED,
  );

  return copy === CONTENT_COPY.PUBLISHED
    ? publishedReferences
    : or(
        eq(contentReferences.copy, CONTENT_COPY.DRAFT),
        and(publishedReferences, isNull(contentDocuments.draft)),
      );
}

export function liveUsesOf(
  tenantId: string,
  toIds: string[],
  copy: TContentCopy,
) {
  return and(
    liveDocumentsWithCopy(tenantId, copy),
    inArray(contentReferences.toId, toIds),
    referencesReadFromCopy(copy),
    ne(contentReferences.fromId, contentReferences.toId),
    ne(contentDocuments.type, TRANSLATION_METADATA_TYPE),
  );
}
