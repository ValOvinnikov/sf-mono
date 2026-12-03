import type { TContentDocument, TMaybeUndefined } from '@shinefold/config';
import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasBlockText } from '@shinefold/utils/portable-text';
import { isPlainObject } from '@shinefold/utils/primitives';

const hasSummaryText = (
  document: TMaybeUndefined<TContentDocument>,
): boolean => {
  const takeaways = document?.[POST_TAKEAWAYS_FIELD];
  return (
    isPlainObject(takeaways) &&
    Array.isArray(takeaways.summary) &&
    hasBlockText(takeaways.summary)
  );
};

export const hasStoredPostTakeaways = async (
  tenantId: string,
  postId: string,
): Promise<boolean> => {
  const entries = await Promise.all(
    [CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED].map((copy) =>
      queries.contentDocuments.getContentDocument(tenantId, postId, copy),
    ),
  );
  return entries.some((entry) => hasSummaryText(entry?.document));
};
