import 'server-only';

import { readReferenceId } from '@platform/components/features/content-editor/content-document-form/field-kinds/reference-value';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadPageTree } from '@platform/server/content-editor/load-page-tree';
import type { TContentSectionHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { pageTreeAddresses } from '@platform/utils/page-tree-addresses/page-tree-addresses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

export const loadPageEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
  sectionHref: TContentSectionHref,
) => {
  const [moduleUses, pageAddresses] = await Promise.all([
    loadModuleSectionUses(tenant.id, document),
    document._type === ADDED_PAGE_TYPE
      ? loadPageTree(tenant, sectionHref(CONTENT_SECTION.PAGES)).then(
          ({ added }) => pageTreeAddresses(added),
        )
      : {},
  ]);

  return {
    moduleUses,
    pageAddresses,
    templateId: readReferenceId(document[TEMPLATE_FIELD]),
  };
};
