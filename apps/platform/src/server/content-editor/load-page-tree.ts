import 'server-only';

import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  buildPageTree,
  type TPageTree,
} from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export const loadPageTree = async (
  tenant: TPlatformTenant,
  listPath: string,
): Promise<TPageTree> =>
  buildPageTree(
    await queries.contentDocuments.listPageRows(tenant.id),
    {
      defaultLanguage: tenant.locale,
      languages: queries.tenants.selectLiveLocalesWithin(
        tenant,
        tenant.entitlements,
      ),
    },
    (id) => contentDocumentHref(listPath, id),
  );
