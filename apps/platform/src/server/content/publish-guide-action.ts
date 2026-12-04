'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadGuide } from '@platform/server/content-editor/load-guide';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { changedGuidePages } from '@platform/utils/guide/guide';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { hasArrayGotItems, hasLength } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { partition } from 'remeda';

import type { TPublishContentRefusal } from './publish-content-result';
import type {
  TPublishGuideResult,
  TUnpublishedGuidePage,
} from './publish-guide-result';
import { loadGuidePublishSets } from './publish-set/load-guide-publish-sets';
import {
  documentSetProblems,
  listedDocuments,
} from './publish-set/publish-document-set';
import { publishListedDocuments } from './publish-set/publish-listed-documents';

export const publishGuideAction = async (
  tenantId: string,
  guideId: string,
): Promise<TPublishGuideResult> => {
  const refuse = (reason: TPublishContentRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, {
      tenantId,
      documentId: guideId,
      reason,
    });
    return refusedOutcome(reason);
  };
  if (!tenantIdSchema.safeParse(tenantId).success) {
    return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership, viewer } = await requireContentEditor(tenantId);
  if (tenant.isArchived) return refuse(CONTENT_PUBLISH_REFUSAL.ARCHIVED);

  try {
    const guide = await loadGuide(tenant, guideId, '', undefined);
    if (!guide) return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    const pages = changedGuidePages(guide);
    if (!hasArrayGotItems(pages)) {
      return refuse(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }

    const [sets, context] = await Promise.all([
      loadGuidePublishSets(tenant, pages),
      buildContentModelContext(tenant),
    ]);
    const isPermitted = sets.every(({ root, members }) =>
      [root, ...members].every(({ document }) =>
        canTakeContentAction(viewer, document._type, CONTENT_ACTION.PUBLISH),
      ),
    );
    if (!isPermitted) return refuse(CONTENT_PUBLISH_REFUSAL.OWNER_ONLY);

    const [ready, unpublished] = partition(
      sets.map((set) => ({
        set,
        problemCount: documentSetProblems(set, context).length,
      })),
      ({ problemCount }) => !problemCount,
    );
    const listed = ready.flatMap(({ set }) => listedDocuments(set));
    if (hasLength(listed)) {
      const published = await publishListedDocuments(
        tenant.id,
        membership.userId,
        listed,
      );
      if (!published.ok) return published.error;
    }

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: ready.length,
      unpublished: unpublished.map(
        ({ set, problemCount }): TUnpublishedGuidePage => ({
          id: set.root.id,
          problemCount,
        }),
      ),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
      tenantId: tenant.id,
      documentId: guideId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
