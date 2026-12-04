import 'server-only';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isUndefined } from '@shinefold/utils/primitives';
import { isDeepEqual } from 'remeda';

type TSavedDraft = {
  tenantId: string;
  documentId: string;
  revision: number;
  userId: string;
};

const discardDraftMatchingPublished = async ({
  tenantId,
  documentId,
  revision,
  userId,
}: TSavedDraft): Promise<TMaybeUndefined<number>> => {
  const { getContentDocument, discardContentDocumentDraft } =
    queries.contentDocuments;
  const [draft, published] = await Promise.all([
    getContentDocument(tenantId, documentId, CONTENT_COPY.DRAFT),
    getContentDocument(tenantId, documentId, CONTENT_COPY.PUBLISHED),
  ]);

  if (
    !draft ||
    !published ||
    !isDeepEqual(draft.document, published.document)
  ) {
    return undefined;
  }

  const discarded = await discardContentDocumentDraft(
    tenantId,
    documentId,
    revision,
    userId,
  );

  return discarded.ok ? discarded.data.revision : undefined;
};

export const settleSavedDraft = async (saved: TSavedDraft) => {
  const discardedRevision = await discardDraftMatchingPublished(saved);

  return {
    revision: discardedRevision ?? saved.revision,
    matchesPublished: !isUndefined(discardedRevision),
  };
};
