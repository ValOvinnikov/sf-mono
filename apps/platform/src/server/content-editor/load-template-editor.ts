import 'server-only';

import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplatePages } from '@platform/server/content-editor/load-template-pages';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentDocument } from '@shinefold/config/types';

export const loadTemplateEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
) => {
  const [pages, moduleUses, siteColorMode] = await Promise.all([
    loadTemplatePages(tenant, document._id),
    loadModuleSectionUses(tenant.id, document),
    loadSiteColorMode(tenant.id),
  ]);

  return { pages, moduleUses, siteColorMode };
};
