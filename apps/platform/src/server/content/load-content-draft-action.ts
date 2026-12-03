'use server';

import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import {
  findContentEditorDocument,
  type TContentEditorDocument,
} from '@platform/server/content-editor/load-content-editor-document';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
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

export type TLoadContentDraftResult =
  | ({ outcome: typeof ACTION_OUTCOME.SUCCESS } & TReloadedContentDocument)
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: typeof CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export type TLoadContentDraft = () => Promise<TLoadContentDraftResult>;

export const loadContentDraftAction = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<TLoadContentDraftResult> => {
  const editor = await findContentEditor(tenantId);
  if (!editor || !isEditableContentSection(section)) {
    return refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND);
  }

  const { tenant } = editor;
  try {
    const loaded = await findContentEditorDocument(
      tenant.id,
      section,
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
