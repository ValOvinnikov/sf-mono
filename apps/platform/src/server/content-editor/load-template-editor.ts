import 'server-only';

import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplateKinds } from '@platform/server/content-editor/load-template-kinds';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentDocument } from '@shinefold/config/types';

export const loadTemplateEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
) => {
  const [{ kinds, pagesOf }, moduleUses, siteColorMode] = await Promise.all([
    loadTemplateKinds(tenant),
    loadModuleSectionUses(tenant.id, document),
    loadSiteColorMode(tenant.id),
  ]);
  const kind = kinds.find(({ type }) => type === document._type);

  return {
    kinds,
    templates: kind?.templates ?? [],
    samplePages: pagesOf(document._id),
    moduleUses,
    siteColorMode,
  };
};
