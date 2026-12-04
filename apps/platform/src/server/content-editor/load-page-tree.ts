import 'server-only';

import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  buildPageTree,
  type TPageTree,
} from '@platform/utils/page-tree/page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

export const buildTenantPageTree = (
  tenant: TPlatformTenant,
  pageRows: readonly TPageListRow[],
  listPath: string,
  shownLanguage?: TLocaleIsoCode,
): TPageTree =>
  buildPageTree(
    pageRows,
    {
      defaultLanguage: tenant.locale,
      languages: queries.tenants.selectLiveLocalesWithin(
        tenant,
        tenant.entitlements,
      ),
    },
    (id) => contentDocumentHref(listPath, id),
    shownLanguage,
  );

export const loadPageTree = async (
  tenant: TPlatformTenant,
  listPath: string,
  shownLanguage: TLocaleIsoCode,
): Promise<TPageTree> =>
  buildTenantPageTree(
    tenant,
    await queries.contentDocuments.listPageRows(tenant.id),
    listPath,
    shownLanguage,
  );
