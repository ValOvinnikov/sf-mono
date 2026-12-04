'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { TRANSLATION_STATE } from '@platform/constants/content-language';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';

import { buildTranslationDocument } from './build-translation-document';
import {
  admitContentDocumentAction,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { isAtContentCeiling } from './is-at-content-ceiling';
import { isTranslatedPageType } from './load-page-translations';
import { offeredContentLanguages } from './resolve-content-language-state';

export type TCreateTranslationResult =
  | TNewContentDocumentResult
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: typeof TRANSLATION_STATE.IN_TRASH;
    };

export const createTranslationAction = async (
  tenantId: string,
  section: string,
  sourceId: string,
  language: string,
): Promise<TCreateTranslationResult> => {
  const access = await admitContentDocumentAction(tenantId, section);
  if (!access.isAdmitted) return access.refusal;

  const { tenant, membership, viewer } = access.context;
  const { offered } = offeredContentLanguages(tenant);
  const entry = await queries.contentDocuments.getContentDocument(
    tenant.id,
    sourceId,
    CONTENT_COPY.DRAFT,
  );
  const type = entry?.document._type;
  if (
    !entry ||
    !type ||
    !isOneOf(access.types, type) ||
    !isTranslatedPageType(type) ||
    type === LOCKED_PAGE_TYPE ||
    !isOneOf(offered, language)
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }
  if (!canTakeContentAction(viewer, type, CONTENT_ACTION.CREATE)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.OWNER_ONLY);
  }
  if (await isAtContentCeiling(tenant.id, type)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.AT_CEILING);
  }

  const id = crypto.randomUUID();
  const logContext = { tenantId: tenant.id, sourceId, language };

  try {
    const result =
      await queries.contentDocuments.createContentDocumentTranslation(
        tenant.id,
        sourceId,
        await buildTranslationDocument(tenant, entry.document, id, language),
        membership.userId,
      );
    if (result.ok) return { outcome: ACTION_OUTCOME.SUCCESS, id };

    const existing = result.error;
    if (!existing) {
      logger.error(CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED, logContext);
      return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
    }

    return existing.isInTrash
      ? { outcome: ACTION_OUTCOME.REFUSED, reason: TRANSLATION_STATE.IN_TRASH }
      : { outcome: ACTION_OUTCOME.SUCCESS, id: existing.id };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
