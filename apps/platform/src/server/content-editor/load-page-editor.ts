import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { buildTenantPageTree } from '@platform/server/content-editor/load-page-tree';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { findGuideOf } from '@platform/utils/guide/guide';
import { landingPageAddresses } from '@platform/utils/landing-page-addresses/landing-page-addresses';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

type TLandingPagePlace = {
  pageAddresses: Record<string, string>;
  guide?: TPageTreeRow;
};

const loadLandingPagePlace = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
  pagesPath: string,
): Promise<TLandingPagePlace> => {
  const pageRows = await queries.contentDocuments.listPageRows(tenant.id);
  const language = contentRowLanguage(document.language, tenant.locale);
  const { added } = buildTenantPageTree(tenant, pageRows, pagesPath, language);

  return {
    pageAddresses: landingPageAddresses(pageRows, language),
    guide: findGuideOf(added, document._id),
  };
};

export const loadPageEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
  pagesPath: string,
) => {
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const [moduleUses, place, templateSections, siteColorMode] =
    await Promise.all([
      loadModuleSectionUses(tenant.id, document),
      document._type === ADDED_PAGE_TYPE
        ? loadLandingPagePlace(tenant, document, pagesPath)
        : { pageAddresses: {}, guide: undefined },
      templateId ? loadTemplateSections(tenant, templateId) : undefined,
      loadSiteColorMode(tenant.id),
    ]);
  return {
    moduleUses,
    ...place,
    hasTemplate: Boolean(templateId),
    templateSections,
    siteColorMode,
  };
};
