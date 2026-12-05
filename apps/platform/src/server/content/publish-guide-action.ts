'use server';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { planLandingRedirectWrites } from '@platform/server/content/landing-redirects/plan-landing-redirect-writes';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadPageFamily } from '@platform/server/content-editor/load-page-family';
import { changedGuidePages } from '@platform/utils/guide/guide';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';

import {
  publishGuideInputSchema,
  type TPublishGuideInput,
  type TPublishGuideResult,
} from './publish-guide-result';
import { holdGuideSets } from './publish-set/hold-guide-sets';
import { loadGuidePublishSets } from './publish-set/load-guide-publish-sets';
import {
  listedDocuments,
  publishedDocuments,
  staleDocumentRefusal,
} from './publish-set/publish-document-set';
import { publishListedDocuments } from './publish-set/publish-listed-documents';
import {
  catchPublishFailure,
  isPublishSetPermitted,
  publishRefusal,
} from './publish-set/publish-set-shell';

export const publishGuideAction = async (
  tenantId: string,
  guideId: string,
  input: TPublishGuideInput,
): Promise<TPublishGuideResult> => {
  const refuse = publishRefusal({ tenantId, documentId: guideId });
  const parsed = publishGuideInputSchema.safeParse(input);
  if (!tenantIdSchema.safeParse(tenantId).success || !parsed.success) {
    return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership, viewer } = await requireContentEditor(tenantId);
  if (tenant.isArchived) return refuse(CONTENT_PUBLISH_REFUSAL.ARCHIVED);

  const { revisions } = parsed.data;
  return catchPublishFailure({ tenantId, documentId: guideId }, async () => {
    const guide = await loadPageFamily(tenant, guideId);
    if (!guide) return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    const pages = changedGuidePages(guide).filter(({ id }) => id in revisions);
    if (!hasArrayGotItems(pages)) {
      return refuse(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }

    const [sets, context] = await Promise.all([
      loadGuidePublishSets(tenant, pages, revisions),
      buildContentModelContext(tenant),
    ]);
    if (!sets.every((set) => isPublishSetPermitted(viewer, set))) {
      return refuse(CONTENT_PUBLISH_REFUSAL.OWNER_ONLY);
    }
    const stale = sets.map(staleDocumentRefusal).find(Boolean);
    if (stale) return stale;

    const held = await holdGuideSets({ tenant, sets, context });
    if (!held.ok) return held.error;
    const { ready, unpublished } = held.data;
    const listed = ready.flatMap(listedDocuments);
    if (hasLength(listed)) {
      const published = await publishListedDocuments({
        tenantId: tenant.id,
        userId: membership.userId,
        rootId: guideId,
        listed,
        redirects: await planLandingRedirectWrites(
          tenant.id,
          ready.flatMap(publishedDocuments),
        ),
      });
      if (!published.ok) return published.error;
    }

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: ready.length,
      unpublished,
    };
  });
};
