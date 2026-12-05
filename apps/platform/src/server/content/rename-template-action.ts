'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { contentTitleSchema } from '@platform/utils/content-title-schema/content-title-schema';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, isOutcomeRefused } from '@shinefold/config';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { TActionResult } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitContentDocumentAction,
  documentTypeRefusal,
} from './content-document-action-input';
import { settleSavedDraft } from './settle-saved-draft';

export type TRenameTemplateResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  never,
  never,
  TContentDocumentRefusal
>;

export const renameTemplateAction = async (
  tenantId: string,
  templateId: string,
  title: string,
): Promise<TRenameTemplateResult> => {
  const access = await admitContentDocumentAction(
    tenantId,
    CONTENT_SECTION.TEMPLATES,
  );
  if (!access.isAdmitted) {
    const { refusal } = access;

    return isOutcomeRefused(refusal)
      ? refusedOutcome(refusal.reason)
      : toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }

  const parsedTitle = contentTitleSchema.safeParse(title);
  if (!parsedTitle.success) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const { context, types } = access;
  const { tenant, membership, viewer } = context;

  try {
    const entry = await queries.contentDocuments.getContentDocument(
      tenant.id,
      templateId,
      CONTENT_COPY.DRAFT,
    );
    const refusal = documentTypeRefusal(types, entry?.document._type, {
      viewer,
      action: CONTENT_ACTION.EDIT,
    });
    if (refusal || !entry) {
      return refusedOutcome(refusal ?? CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
    }

    const saved = await queries.contentDocuments.saveContentDocumentDraft(
      tenant.id,
      { ...entry.document, [TITLE_FIELD]: parsedTitle.data },
      entry.revision,
      membership.userId,
    );
    if (!saved.ok) return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);

    await settleSavedDraft({
      tenantId: tenant.id,
      documentId: templateId,
      revision: saved.data.revision,
      userId: membership.userId,
    });

    return toOutcome(ACTION_OUTCOME.SUCCESS);
  } catch (error) {
    logger.error(CONTENT_DOCUMENT_LOG.RENAME_FAILED, {
      tenantId: tenant.id,
      documentId: templateId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
