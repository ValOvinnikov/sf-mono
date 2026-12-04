import 'server-only';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { copySectionsForPageAction } from '@platform/server/content/copy-sections-for-page-action';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { listLibraryModulesAction } from '@platform/server/content/list-library-modules-action';
import { loadContentDocumentAction } from '@platform/server/content/load-content-document-action';
import { publishWithSectionsAction } from '@platform/server/content/publish-with-sections-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';

export const bindModuleSectionActions = (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
) => {
  const root = [tenantId, section, documentId] as const;

  return {
    publishSet: {
      publish: publishWithSectionsAction.bind(null, ...root),
      copyForThisPage: copySectionsForPageAction.bind(null, ...root),
    },
    inPlaceActions: {
      loadDocument: loadContentDocumentAction.bind(null, tenantId, section),
      saveDraft: saveContentDraftAction.bind(null, tenantId, section),
    },
    pickerActions: {
      createModule: createModuleAction.bind(null, tenantId, section),
      listLibraryModules: listLibraryModulesAction.bind(null, tenantId),
    },
  };
};
