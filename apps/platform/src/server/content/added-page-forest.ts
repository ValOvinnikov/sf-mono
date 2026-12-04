import 'server-only';

import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import {
  buildPageTree,
  type TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export const loadAddedPageForest = async (
  tenant: TPlatformTenant,
  pageId: string,
): Promise<TPageTreeRow[]> => {
  const pageRows = await queries.contentDocuments.listPageRows(tenant.id);
  const page = pageRows.find(({ id }) => id === pageId);

  return buildPageTree(
    pageRows,
    { defaultLanguage: tenant.locale, languages: [tenant.locale] },
    (id) => id,
    contentRowLanguage(page?.language, tenant.locale),
  ).added;
};
