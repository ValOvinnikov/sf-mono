import 'server-only';

import type { TInPlaceDocumentActions } from '@platform/components/features/content-editor/fields/in-place-document';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';

export const bindInPlaceDocumentActions = (
  tenantId: string,
  section: TEditableContentSection,
): TInPlaceDocumentActions => ({
  loadDocument: loadContentDocumentAction.bind(null, tenantId, section),
  saveDraft: saveContentDraftAction.bind(null, tenantId, section),
});
