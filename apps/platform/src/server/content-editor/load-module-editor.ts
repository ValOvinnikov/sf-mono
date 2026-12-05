import 'server-only';

import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadModuleUses } from '@platform/server/content-editor/module-uses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';

export const loadModuleEditor = async (
  tenant: TPlatformTenant,
  documentId: string,
  language: TLocaleIsoCode,
) => {
  const [uses, siteColorMode] = await Promise.all([
    loadModuleUses(tenant.id, documentId, CONTENT_COPY.DRAFT, language),
    loadSiteColorMode(tenant.id),
  ]);

  return { uses, siteColorMode };
};
