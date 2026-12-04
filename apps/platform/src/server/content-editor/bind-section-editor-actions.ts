import 'server-only';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { listLibraryModulesAction } from '@platform/server/content/list-library-modules-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';

export const bindSectionEditorActions = (
  tenantId: string,
  section: TEditableContentSection,
) => ({
  inPlaceActions: {
    loadDocument: loadContentDocumentAction.bind(null, tenantId, section),
    saveDraft: saveContentDraftAction.bind(null, tenantId, section),
  },
  pickerActions: {
    createModule: createModuleAction.bind(null, tenantId, section),
    listLibraryModules: listLibraryModulesAction.bind(null, tenantId),
  },
});
