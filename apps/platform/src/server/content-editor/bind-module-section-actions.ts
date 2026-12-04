import 'server-only';

import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { copySectionsForPageAction } from '@platform/server/content/copy-sections-for-page-action';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { listLibraryModulesAction } from '@platform/server/content/list-library-modules-action';
import { publishWithSectionsAction } from '@platform/server/content/publish-with-sections-action';
import { bindInPlaceDocumentActions } from '@platform/server/content-editor/bind-in-place-document-actions';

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
    inPlaceActions: bindInPlaceDocumentActions(tenantId, section),
    pickerActions: {
      createModule: createModuleAction.bind(null, tenantId, section),
      listLibraryModules: listLibraryModulesAction.bind(null, tenantId),
    },
  };
};
