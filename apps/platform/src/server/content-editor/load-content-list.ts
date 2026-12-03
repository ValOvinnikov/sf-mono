import 'server-only';

import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { contentTitlePathsByType } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  type TContentListPage,
  toContentListPage,
} from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { toContentListRows } from '@platform/utils/content-list-row/content-list-row';
import { contentListValuesByType } from '@platform/utils/content-list-values/content-list-values';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { queries } from '@shinefold/db';
import { getLocale, getTranslations } from 'next-intl/server';

export const loadContentList = async (
  tenant: TPlatformTenant,
  { section, listPath }: TContentListTarget,
  query: TContentListQuery,
): Promise<TContentListPage> => {
  const contentLanguages = {
    defaultLanguage: tenant.locale,
    languages: queries.tenants.selectLiveLocalesWithin(
      tenant,
      tenant.entitlements,
    ),
  };
  const [rows, locale, tEditor, tModel] = await Promise.all([
    queries.contentDocuments.listContentDocumentRows(
      tenant.id,
      contentTitlePathsByType(CONTENT_SECTION_EDITORS[section].types),
      contentListValuesByType(section),
      contentLanguages,
    ),
    getLocale(),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);

  return toContentListPage(
    toContentListRows(rows, contentLanguages, (id) =>
      contentDocumentHref(listPath, id),
    ),
    query,
    {
      locale,
      untitledTitle: (type) => untitledContentTitle(tEditor, tModel, type),
    },
  );
};
