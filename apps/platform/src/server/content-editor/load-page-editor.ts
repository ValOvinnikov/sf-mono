import 'server-only';

import type { TContentEditorSite } from '@platform/components/features/content-editor/content-document-form/content-document-form-types';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { buildTenantPageTree } from '@platform/server/content-editor/load-page-tree';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplateSections } from '@platform/server/content-editor/load-template-sections';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { findGuideOf, findPagesPanelTop } from '@platform/utils/guide/guide';
import { landingPageAddresses } from '@platform/utils/landing-page-addresses/landing-page-addresses';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

type TLandingPagePlace = {
  pageSite: Pick<TContentEditorSite, 'pageAddresses' | 'hiddenFieldNames'>;
  guide?: TPageTreeRow;
  pagesPanelTop?: TPageTreeRow;
};

const loadLandingPagePlace = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
  pagesPath: string,
): Promise<TLandingPagePlace> => {
  const pageRows = await queries.contentDocuments.listPageRows(tenant.id);
  const language = contentRowLanguage(document.language, tenant.locale);
  const { added } = buildTenantPageTree(tenant, pageRows, pagesPath, language);

  const guide = findGuideOf(added, document._id);

  return {
    pageSite: {
      pageAddresses: landingPageAddresses(pageRows, language),
      hiddenFieldNames:
        guide && guide.id !== document._id ? [SECTION_NAVIGATION_FIELD] : [],
    },
    guide,
    pagesPanelTop: findPagesPanelTop(added, document._id),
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
        : { pageSite: {}, guide: undefined, pagesPanelTop: undefined },
      templateId ? loadTemplateSections(tenant, templateId) : undefined,
      loadSiteColorMode(tenant.id),
    ]);
  return {
    moduleUses,
    ...place,
    templateId,
    templateSections,
    siteColorMode,
  };
};
