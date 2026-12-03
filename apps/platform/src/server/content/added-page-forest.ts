import 'server-only';

import {
  buildPageTree,
  type TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export const loadAddedPageForest = async (
  tenant: TPlatformTenant,
): Promise<TPageTreeRow[]> =>
  buildPageTree(
    await queries.contentDocuments.listPageRows(tenant.id),
    { defaultLanguage: tenant.locale, languages: [tenant.locale] },
    (id) => id,
  ).added;
