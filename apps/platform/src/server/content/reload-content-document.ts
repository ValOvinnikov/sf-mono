import 'server-only';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import {
  findContentDocumentOfTypes,
  type TContentEditorDocument,
} from '@platform/server/content-editor/load-content-editor-document';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TReloadedContentDocument = {
  loaded: TContentEditorDocument;
  referencedDocuments: TReferencedDocuments;
};

export type TReloadContentDocumentResult =
  | ({ outcome: typeof ACTION_OUTCOME.SUCCESS } & TReloadedContentDocument)
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: typeof CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export const reloadContentDocument = async (
  tenantId: string,
  types: readonly string[],
  documentId: string,
): Promise<TReloadContentDocumentResult> => {
  const editor = await findContentEditor(tenantId);
  if (!editor) return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);

  const { tenant } = editor;
  try {
    const loaded = await findContentDocumentOfTypes(
      tenant.id,
      types,
      documentId,
    );
    if (!loaded) return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      loaded,
      referencedDocuments: await loadReferencedDocuments(
        tenant,
        loaded.document,
      ),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.LOAD_DRAFT_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
