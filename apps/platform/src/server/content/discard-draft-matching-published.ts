import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { queries } from '@shinefold/db';

type TSavedDraft = {
  tenantId: string;
  documentId: string;
  revision: number;
  userId: string;
};

type TSettledDraft = { revision: number; matchesPublished: boolean };

export const settleSavedDraft = async (
  saved: TSavedDraft,
): Promise<TSettledDraft> => {
  const { tenantId, documentId, revision, userId } = saved;
  const kept = { revision, matchesPublished: false };
  const { contentDraftMatchesPublished, discardContentDocumentDraft } =
    queries.contentDocuments;

  try {
    if (!(await contentDraftMatchesPublished(tenantId, documentId))) {
      return kept;
    }

    const discarded = await discardContentDocumentDraft(
      tenantId,
      documentId,
      revision,
      userId,
    );

    return discarded.ok
      ? { revision: discarded.data.revision, matchesPublished: true }
      : kept;
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.MATCHING_DRAFT_DISCARD_FAILED, {
      tenantId,
      documentId,
      ...toLoggableError(error),
    });
    return kept;
  }
};
