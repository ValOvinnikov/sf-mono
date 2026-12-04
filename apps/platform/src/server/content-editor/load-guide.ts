import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { buildTenantPageTree } from '@platform/server/content-editor/load-page-tree';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { isGuideTop } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { findPageRow } from '@platform/utils/page-tree-placement/page-tree-placement';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export const loadGuide = async (
  tenant: TPlatformTenant,
  guideId: string,
  pagesPath: string,
): Promise<TMaybeUndefined<TPageTreeRow>> => {
  const pageRows = await queries.contentDocuments.listPageRows(tenant.id);
  const top = pageRows.find(({ id }) => id === guideId);
  if (top?.type !== ADDED_PAGE_TYPE || !top.hasSectionNavigation) {
    return undefined;
  }

  const { added } = buildTenantPageTree(
    tenant,
    pageRows,
    pagesPath,
    contentRowLanguage(top.language, tenant.locale),
  );
  const guide = findPageRow(added, guideId);

  return guide && isGuideTop(guide) ? guide : undefined;
};
