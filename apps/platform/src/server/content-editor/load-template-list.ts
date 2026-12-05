import 'server-only';

import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { loadTemplatePageGroups } from '@platform/server/content-editor/load-template-kinds';
import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { toContentListRows } from '@platform/utils/content-list-row/content-list-row';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TTemplateListPage,
  toTemplateListPage,
} from '@platform/utils/template-list-page/template-list-page';
import {
  templateListHref,
  type TTemplateListQuery,
} from '@platform/utils/template-list-query/template-list-query';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { getLocale, getTranslations } from 'next-intl/server';

export const loadTemplateList = async (
  tenant: TPlatformTenant,
  { listPath, query }: { listPath: string; query: TTemplateListQuery },
): Promise<TTemplateListPage> => {
  const [documentRows, locale, tEditor, tModel] = await Promise.all([
    listContentRows(tenant.id, TEMPLATE_KIND_TYPES),
    getLocale(),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);
  const pageGroupsOf = await loadTemplatePageGroups(
    tenant.id,
    documentRows.map(({ id }) => id),
  );
  const rows = toContentListRows(
    documentRows,
    tenantContentLanguages(tenant),
    (id) => templateListHref(contentDocumentHref(listPath, id), query),
  ).map((row) => ({ ...row, useCount: pageGroupsOf(row.id).length }));

  return toTemplateListPage(rows, query, {
    locale,
    untitledTitle: (type) => untitledContentTitle(tEditor, tModel, type),
  });
};
