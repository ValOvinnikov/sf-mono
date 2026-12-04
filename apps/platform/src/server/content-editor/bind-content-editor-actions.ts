import 'server-only';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { discardContentChangesAction } from '@platform/server/content/discard-content-changes-action';
import { duplicateContentDocumentAction } from '@platform/server/content/duplicate-content-document-action';
import { loadContentDraftAction } from '@platform/server/content/load-content-draft-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import { publishContentAction } from '@platform/server/content/publish-content-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { unpublishContentAction } from '@platform/server/content/unpublish-content-action';

export const bindContentEditorActions = (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  listPath: string,
) => {
  const target = [tenantId, section, documentId] as const;

  return {
    saveDraft: saveContentDraftAction.bind(null, ...target),
    publishContent: publishContentAction.bind(null, ...target),
    loadDraft: loadContentDraftAction.bind(null, ...target),
    createContent: createContentDocumentAction.bind(null, tenantId, section),
    moveToTrash: moveContentDocumentToTrashAction.bind(null, ...target),
    duplicate: {
      request: duplicateContentDocumentAction.bind(null, ...target),
      listPath,
    },
    revert: {
      unpublish: unpublishContentAction.bind(null, ...target),
      discardChanges: discardContentChangesAction.bind(null, ...target),
    },
  };
};
