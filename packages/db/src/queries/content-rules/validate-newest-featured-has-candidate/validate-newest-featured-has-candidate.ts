import {
  CONTENT_LOOKUP_RULE,
  POST_PAGE_TYPE,
  POST_SOURCE,
} from '@shinefold/config/constants';
import {
  POST_FEATURED_FIELD,
  POST_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import {
  reportWhen,
  type TContentRuleProblem,
} from '@shinefold/db/queries/content-rules/content-rule-check';
import { listDocumentsOfType } from '@shinefold/db/queries/content-rules/current-documents';
import { isPostPublished } from '@shinefold/db/queries/content-rules/published-post';

export async function validateNewestFeaturedHasCandidate(
  tenantId: string,
  document: TContentDocument,
): Promise<TContentRuleProblem[]> {
  if (document[POST_SOURCE_FIELD] !== POST_SOURCE.NEWEST_FEATURED) return [];

  const posts = await listDocumentsOfType(tenantId, POST_PAGE_TYPE);

  return reportWhen(
    !posts.some(
      (post) => post[POST_FEATURED_FIELD] === true && isPostPublished(post),
    ),
    {
      path: [POST_SOURCE_FIELD],
      code: CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE,
      params: {},
    },
  );
}
