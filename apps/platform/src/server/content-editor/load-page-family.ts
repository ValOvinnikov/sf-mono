import 'server-only';

import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { buildTenantPageTree } from '@platform/server/content-editor/load-page-tree';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { findPageRow } from '@platform/utils/page-tree-placement/page-tree-placement';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

export const pageFamilyOf = (
  tenant: TPlatformTenant,
  pageRows: readonly TPageListRow[],
  topId: string,
  pagesPath = '',
): TMaybeUndefined<TPageTreeRow> => {
  const top = pageRows.find(({ id }) => id === topId);
  if (top?.type !== ADDED_PAGE_TYPE) return undefined;

  const { added } = buildTenantPageTree(
    tenant,
    pageRows,
    pagesPath,
    contentRowLanguage(top.language, tenant.locale),
    { listsUntranslated: true },
  );

  return findPageRow(added, topId);
};

export const loadPageFamily = async (
  tenant: TPlatformTenant,
  topId: string,
): Promise<TMaybeUndefined<TPageTreeRow>> =>
  pageFamilyOf(
    tenant,
    await queries.contentDocuments.listPageRows(tenant.id),
    topId,
  );
