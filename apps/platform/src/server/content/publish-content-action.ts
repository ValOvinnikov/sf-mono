'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import {
  CONTENT_PUBLISH_REFUSAL,
  type TContentPublishRefusal,
} from '@platform/constants/content-publish';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { hasLength } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitContentRevisionAction,
  findSectionDocument,
  type TContentRevisionInput,
} from './admit-content-revision-action';
import { changedElsewhereValues } from './changed-elsewhere-values';
import type { TPublishContentResult } from './publish-content-result';
import { revalidateContent } from './revalidate-content';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

export const publishContentAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TContentRevisionInput,
): Promise<TPublishContentResult> => {
  const refuse = (reason: TContentPublishRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, {
      tenantId,
      documentId,
      reason,
    });
    return refusedOutcome(reason);
  };

  const access = await admitContentRevisionAction(tenantId, section, input);
  if (!access.isAdmitted) return refuse(access.reason);

  const {
    context: { tenant, membership, viewer },
    section: admittedSection,
    revision,
  } = access;

  try {
    const entry = await findSectionDocument(
      tenant.id,
      admittedSection,
      documentId,
    );
    if (!entry) return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    if (
      !canTakeContentAction(
        viewer,
        entry.document._type,
        CONTENT_ACTION.PUBLISH,
      )
    ) {
      return refuse(CONTENT_PUBLISH_REFUSAL.OWNER_ONLY);
    }
    if (
      await isStoredAutomaticRedirect(tenant.id, admittedSection, documentId)
    ) {
      return refuse(CONTENT_PUBLISH_REFUSAL.READ_ONLY);
    }

    const problems =
      entry.revision === revision
        ? validateContentDocument(
            entry.document,
            await buildContentModelContext(tenant),
          ).filter(isErrorProblem)
        : [];
    if (hasLength(problems)) {
      return { outcome: ACTION_OUTCOME.INVALID, problems };
    }

    const published = await queries.contentDocuments.publishContentDocument(
      tenant.id,
      documentId,
      revision,
      membership.userId,
    );
    if (!published.ok) {
      return published.error
        ? refusedOutcome(
            CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
            changedElsewhereValues(published.error),
          )
        : refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }

    const { before, after } = published.data;
    await revalidateContent({
      tenantId: tenant.id,
      operation: before
        ? SANITY_WEBHOOK_OPERATION.UPDATE
        : SANITY_WEBHOOK_OPERATION.CREATE,
      before: before ?? null,
      after,
    });

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: published.data.revision,
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
