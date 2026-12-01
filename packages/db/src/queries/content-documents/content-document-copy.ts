import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNotNull, isNull, sql } from 'drizzle-orm';

export type TContentDocumentEntry = {
  document: TContentDocument;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
};

export const draftOrPublishedCopy = sql`coalesce(${contentDocuments.draft}, ${contentDocuments.published})`;

export function contentDocumentEntryColumns(copy: TContentCopy) {
  const document =
    copy === CONTENT_COPY.DRAFT
      ? draftOrPublishedCopy
      : sql`${contentDocuments.published}`;

  return {
    document: document.mapWith(contentDocuments.published),
    revision: contentDocuments.revision,
    createdAt: contentDocuments.createdAt,
    updatedAt: contentDocuments.updatedAt,
  };
}

export function liveDocumentsWithCopy(tenantId: string, copy: TContentCopy) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    isNull(contentDocuments.deletedAt),
    copy === CONTENT_COPY.PUBLISHED
      ? isNotNull(contentDocuments.published)
      : undefined,
  );
}

export function publishedCopyColumns(document: TContentDocument) {
  return {
    id: document._id,
    type: document._type,
    language: document.language ?? null,
    published: document,
    publishedAt: new Date(),
  };
}
