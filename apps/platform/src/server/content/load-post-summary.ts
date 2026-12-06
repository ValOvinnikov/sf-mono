import 'server-only';

import {
  POST_PUBLICATION,
  type TPostPublication,
} from '@platform/constants/post-summary';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { storedPostTakeawaysSchema } from '@platform/utils/post-summary-schema/post-summary-schema';
import { AI_ASSISTANCE_MODE } from '@shinefold/config/constants';
import {
  POST_PUBLISHED_AT_FIELD,
  POST_TAKEAWAYS_FIELD,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
  TPostSummary,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { countBlockWords, hasBlockText } from '@shinefold/utils/portable-text';
import { isString } from '@shinefold/utils/primitives';

type TPostSummaryAllowance = { left: number; total: number };

export type TPostSummaryRead = {
  summary: TPostSummary;
  wordCount: number;
  isToReview: boolean;
  publication: TPostPublication;
  allowance: TPostSummaryAllowance;
  isAiOff: boolean;
  isAiAutomatic: boolean;
};

export const readStoredTakeaways = (
  document: TMaybeUndefined<TContentDocument>,
) => {
  const parsed = storedPostTakeawaysSchema.safeParse(
    document?.[POST_TAKEAWAYS_FIELD],
  );

  return parsed.success ? parsed.data : undefined;
};

const publicationOf = (
  published: TMaybeUndefined<TContentDocument>,
  now = new Date(),
): TPostPublication => {
  if (!published) return POST_PUBLICATION.UNPUBLISHED;

  const publishedAt = published[POST_PUBLISHED_AT_FIELD];

  return isString(publishedAt) && new Date(publishedAt) > now
    ? POST_PUBLICATION.SCHEDULED
    : POST_PUBLICATION.LIVE;
};

export const loadPostSummary = async (
  { id, entitlements: { aiAssistsPerMonth } }: TPlatformTenant,
  postId: string,
): Promise<TPostSummaryRead> => {
  const [draft, published, used, aiAssistanceMode] = await Promise.all([
    queries.contentDocuments.getContentDocument(id, postId, CONTENT_COPY.DRAFT),
    queries.contentDocuments.getContentDocument(
      id,
      postId,
      CONTENT_COPY.PUBLISHED,
    ),
    queries.aiAssists.countAiAssistsThisMonth(id),
    queries.settingsFeatures.getAiAssistanceMode(id),
  ]);
  const takeaways = readStoredTakeaways(draft?.document);
  const summary = takeaways?.summary ?? [];
  const generatedAt = takeaways?.generatedAt;

  return {
    summary,
    wordCount: countBlockWords(summary),
    isToReview:
      hasBlockText(summary) &&
      isString(generatedAt) &&
      generatedAt !== readStoredTakeaways(published?.document)?.generatedAt,
    publication: publicationOf(published?.document),
    allowance: {
      left: Math.max(aiAssistsPerMonth - used, 0),
      total: aiAssistsPerMonth,
    },
    isAiOff: aiAssistanceMode === AI_ASSISTANCE_MODE.OFF,
    isAiAutomatic: aiAssistanceMode === AI_ASSISTANCE_MODE.AUTOMATIC,
  };
};
