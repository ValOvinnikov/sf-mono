import { STARTER_DOCUMENT_ID_PREFIX } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeNull,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { referringDocumentJoin } from '@shinefold/db/queries/content-documents/content-document-referrers';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, asc, eq, inArray, isNull, like, notLike, sql } from 'drizzle-orm';

export type TContentDocumentCopies = {
  id: string;
  revision: number;
  draft: TMaybeUndefined<TContentDocument>;
  published: TMaybeUndefined<TContentDocument>;
};

export type TStarterContentDocument = TContentDocumentCopies & {
  type: string;
  isEdited: boolean;
};

export type TStarterContent = {
  starterDocuments: TStarterContentDocument[];
  referrers: TContentDocumentCopies[];
};

type TCopiesRow = Omit<TContentDocumentCopies, 'draft' | 'published'> & {
  draft: TMaybeNull<TContentDocument>;
  published: TMaybeNull<TContentDocument>;
};

const STARTER_DOCUMENT_ID_PATTERN = `${STARTER_DOCUMENT_ID_PREFIX}%`;

const copiesColumns = {
  id: contentDocuments.id,
  revision: contentDocuments.revision,
  draft: contentDocuments.draft,
  published: contentDocuments.published,
};

function toCopies<TRow extends TCopiesRow>({
  draft,
  published,
  ...row
}: TRow): Omit<TRow, 'draft' | 'published'> &
  Pick<TContentDocumentCopies, 'draft' | 'published'> {
  return {
    ...row,
    draft: draft ?? undefined,
    published: published ?? undefined,
  };
}

function liveDocumentsOf(tenantId: string) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    isNull(contentDocuments.deletedAt),
  );
}

async function listReferrers(
  tenantId: string,
  starterIds: string[],
): Promise<TContentDocumentCopies[]> {
  if (!hasArrayGotItems(starterIds)) return [];

  const rows = await getDb()
    .selectDistinct(copiesColumns)
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(
      and(
        liveDocumentsOf(tenantId),
        inArray(contentReferences.toId, starterIds),
        notLike(contentDocuments.id, STARTER_DOCUMENT_ID_PATTERN),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(toCopies);
}

export async function listStarterContent(
  tenantId: string,
): Promise<TStarterContent> {
  const rows = await getDb()
    .select({
      ...copiesColumns,
      type: contentDocuments.type,
      isEdited: sql<boolean>`(${contentDocuments.draft} is not null or ${contentDocuments.updatedBy} is not null)`,
    })
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsOf(tenantId),
        like(contentDocuments.id, STARTER_DOCUMENT_ID_PATTERN),
      ),
    )
    .orderBy(asc(contentDocuments.id));
  const starterDocuments = rows.map(toCopies);

  return {
    starterDocuments,
    referrers: await listReferrers(
      tenantId,
      starterDocuments.map(({ id }) => id),
    ),
  };
}
