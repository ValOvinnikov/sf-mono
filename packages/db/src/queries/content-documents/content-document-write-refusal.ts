import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  CONTENT_WRITE_REFUSAL,
  type TContentWriteRefusalReason,
} from '@shinefold/db/constants';
import { hasDraftCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  findContentDocumentLastSave,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-last-save';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isNull, isUndefined } from '@shinefold/utils/primitives';
import { and, eq, inArray } from 'drizzle-orm';
import { indexBy } from 'remeda';

export type TContentDocumentAtRevision = { id: string; revision: number };

export type TContentWriteRefusal =
  | {
      id: string;
      reason: typeof CONTENT_WRITE_REFUSAL.REVISION_MOVED;
      lastSave: TContentDocumentLastSave;
    }
  | {
      id: string;
      reason: Exclude<
        TContentWriteRefusalReason,
        typeof CONTENT_WRITE_REFUSAL.REVISION_MOVED
      >;
    };

export type TContentWriteState = TContentDocumentAtRevision & {
  deletedAt: TMaybeNull<Date>;
  hasDraft: boolean;
};

export const contentWriteStateColumns = {
  id: contentDocuments.id,
  revision: contentDocuments.revision,
  deletedAt: contentDocuments.deletedAt,
  hasDraft: hasDraftCopy,
};

export function tenantDocumentsWithIds(
  tenantId: string,
  ids: readonly string[],
) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    inArray(contentDocuments.id, [...ids]),
  );
}

export async function readContentWriteStates(
  tenantId: string,
  ids: readonly string[],
): Promise<TContentWriteState[]> {
  return getDb()
    .select(contentWriteStateColumns)
    .from(contentDocuments)
    .where(tenantDocumentsWithIds(tenantId, ids));
}

async function refusalOf(
  tenantId: string,
  { id, revision }: TContentDocumentAtRevision,
  state: TMaybeUndefined<TContentWriteState>,
  isDraftRequired: boolean,
): Promise<TMaybeUndefined<TContentWriteRefusal>> {
  if (!state) return { id, reason: CONTENT_WRITE_REFUSAL.NOT_FOUND };
  if (!isNull(state.deletedAt)) {
    return { id, reason: CONTENT_WRITE_REFUSAL.IN_TRASH };
  }
  if (state.revision !== revision) {
    const lastSave = await findContentDocumentLastSave(tenantId, id);

    return lastSave
      ? { id, reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED, lastSave }
      : { id, reason: CONTENT_WRITE_REFUSAL.NOT_FOUND };
  }
  if (isDraftRequired && !state.hasDraft) {
    return { id, reason: CONTENT_WRITE_REFUSAL.NO_DRAFT };
  }

  return undefined;
}

export async function findContentWriteRefusals(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
  states: readonly TContentWriteState[],
  isDraftRequired: boolean,
): Promise<TContentWriteRefusal[]> {
  const stateById = indexBy(states, ({ id }) => id);
  const refusals = await Promise.all(
    listed.map((entry) =>
      refusalOf(tenantId, entry, stateById[entry.id], isDraftRequired),
    ),
  );

  return refusals.filter((refusal) => !isUndefined(refusal));
}
