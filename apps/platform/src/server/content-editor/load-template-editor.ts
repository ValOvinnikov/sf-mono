import 'server-only';

import {
  countPageUses,
  listModuleUses,
  loadOwnIds,
} from '@platform/server/content-editor/load-module-section-uses';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplateKinds } from '@platform/server/content-editor/load-template-kinds';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TContentDocument } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

const loadSectionUses = async (
  tenantId: string,
  document: TContentDocument,
): Promise<Record<string, number>> => {
  const memberIds = sectionMembers(document).map(({ id }) => id);
  if (!hasArrayGotItems(memberIds)) return {};

  const [uses, ownIds] = await Promise.all([
    listModuleUses(tenantId, memberIds),
    loadOwnIds(tenantId, document._id),
  ]);

  return countPageUses(uses, ownIds);
};

export const loadTemplateEditor = async (
  tenant: TPlatformTenant,
  document: TContentDocument,
) => {
  const [{ kinds, pagesOf }, moduleUses, siteColorMode] = await Promise.all([
    loadTemplateKinds(tenant),
    loadSectionUses(tenant.id, document),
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
