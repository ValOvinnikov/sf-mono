'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitContentRevisionAction,
  findSectionDocument,
  type TContentRevisionInput,
} from './admit-content-revision-action';
import { planLandingRedirectWrites } from './landing-redirects/plan-landing-redirect-writes';
import { checkDocumentPublish } from './publish-checks/check-document-publish';
import type {
  TPublishContentRefusal,
  TPublishContentResult,
} from './publish-content-result';
import { publishListedDocuments } from './publish-set/publish-listed-documents';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

export const publishContentAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TContentRevisionInput,
): Promise<TPublishContentResult> => {
  const refuse = (reason: TPublishContentRefusal) => {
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

    const isCurrent = entry.revision === revision;
    const draft = await queries.contentDocuments.getContentDocumentDraft(
      tenant.id,
      documentId,
    );
    if (!draft && isCurrent) {
      return refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }
    const checked =
      draft && isCurrent
        ? await checkDocumentPublish(tenant, documentId, draft.document)
        : undefined;
    if (checked && !checked.ok) return checked.error;

    const redirects = await planLandingRedirectWrites(
      tenant.id,
      draft ? [draft.document] : [],
    );
    const published = await publishListedDocuments({
      tenantId: tenant.id,
      userId: membership.userId,
      rootId: documentId,
      listed: [{ id: documentId, revision }],
      redirects,
    });
    if (!published.ok) return published.error;
    const [publishedDocument] = published.data;
    if (!publishedDocument) {
      return refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
    }

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: publishedDocument.revision,
      problems: checked?.data ?? [],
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
