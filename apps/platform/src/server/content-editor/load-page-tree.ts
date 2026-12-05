import 'server-only';

import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  buildPageTree,
  type TPageTree,
  type TPageTreeOptions,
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
  options?: TPageTreeOptions,
): TPageTree =>
  buildPageTree(
    pageRows,
    tenantContentLanguages(tenant),
    (id) => contentDocumentHref(listPath, id),
    shownLanguage,
    options,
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
    { listsUntranslated: true },
  );
