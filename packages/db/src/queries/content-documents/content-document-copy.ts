import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import {
  type AnyColumn,
  and,
  eq,
  isNotNull,
  isNull,
  type SQL,
  sql,
} from 'drizzle-orm';

export type TContentDocumentEntry = {
  document: TContentDocument;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
};

export const hasDraftCopy = isNotNull(contentDocuments.draft).mapWith(Boolean);

export const hasPublishedCopy = isNotNull(contentDocuments.published).mapWith(
  Boolean,
);

export function currentCopy({
  draft,
  published,
}: {
  draft: AnyColumn;
  published: AnyColumn;
} = contentDocuments): SQL {
  return sql`coalesce(${draft}, ${published})`;
}

export function copyOf(copy: TContentCopy): SQL {
  return copy === CONTENT_COPY.DRAFT
    ? currentCopy()
    : sql`${contentDocuments.published}`;
}

export function contentDocumentEntryColumns(copy: TContentCopy) {
  return {
    document: copyOf(copy).mapWith(contentDocuments.published),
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
