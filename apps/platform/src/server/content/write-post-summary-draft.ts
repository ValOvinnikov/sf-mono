import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { POST_SUMMARY_LOG } from '@platform/constants/post-summary';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import type { TPostSummary } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { pick } from 'remeda';

import { changedElsewhereValues } from './changed-elsewhere-values';
import { readStoredTakeaways } from './load-post-summary';
import type { TSavePostSummaryResult } from './save-post-summary-result';
import { settleSavedDraft } from './settle-saved-draft';

type TWritePostSummaryDraft = {
  tenantId: string;
  postId: string;
  userId: string;
  summary: TPostSummary;
  revision: number;
};

export const writePostSummaryDraft = async ({
  tenantId,
  postId,
  userId,
  summary,
  revision,
}: TWritePostSummaryDraft): Promise<TSavePostSummaryResult> => {
  const refuseNotFound = () => {
    logger.warn(POST_SUMMARY_LOG.SAVE_REFUSED, { tenantId, postId });
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  };

  const draft = await queries.contentDocuments.getContentDocument(
    tenantId,
    postId,
    CONTENT_COPY.DRAFT,
  );
  if (draft?.document._type !== POST_PAGE_TYPE) return refuseNotFound();

  const stored = readStoredTakeaways(draft.document);
  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenantId,
    {
      ...draft.document,
      [POST_TAKEAWAYS_FIELD]: {
        _type: 'postTakeaways',
        ...pick(stored ?? {}, ['generatedAt', 'model']),
        summary,
      },
    },
    revision,
    userId,
  );
  if (saved.ok) {
    const settled = await settleSavedDraft({
      tenantId,
      documentId: postId,
      revision: saved.data.revision,
      userId,
    });
    return { outcome: ACTION_OUTCOME.SUCCESS, revision: settled.revision };
  }

  if (saved.error) {
    return refusedOutcome(
      CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      changedElsewhereValues(saved.error),
    );
  }

  return refuseNotFound();
};
