import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { landingPageAddresses } from '@platform/utils/landing-page-addresses/landing-page-addresses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { lookFormValuesOrDefaults } from '@platform/utils/to-look-form-values/to-look-form-values';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export const loadPageEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
) => {
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const [moduleUses, pageAddresses, templateSections, siteConfig] =
    await Promise.all([
      loadModuleSectionUses(tenant.id, document),
      document._type === ADDED_PAGE_TYPE
        ? queries.contentDocuments
            .listPageRows(tenant.id)
            .then((rows) =>
              landingPageAddresses(rows, document.language ?? tenant.locale),
            )
        : {},
      templateId ? loadTemplateSections(tenant, templateId) : undefined,
      queries.siteConfig.getSiteConfig(tenant.id),
    ]);

  return {
    moduleUses,
    pageAddresses,
    hasTemplate: Boolean(templateId),
    templateSections,
    siteColorMode: lookFormValuesOrDefaults(siteConfig).colorMode,
  };
};
