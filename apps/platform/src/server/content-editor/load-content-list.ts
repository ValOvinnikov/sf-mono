import 'server-only';

import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import { contentTitlePathsByType } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  type TContentListPage,
  toContentListPage,
} from '@platform/utils/content-list-page/content-list-page';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import { toContentListRows } from '@platform/utils/content-list-row/content-list-row';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

type TContentListRequest = {
  section: TEditableContentSection;
  query: TContentListQuery;
  listPath: string;
  locale: TLocaleIsoCode;
};

export const loadContentList = async (
  tenant: TPlatformTenant,
  { section, query, listPath, locale }: TContentListRequest,
): Promise<TContentListPage> => {
  const contentLanguages = {
    defaultLanguage: tenant.locale,
    languages: queries.tenants.selectLiveLocalesWithin(
      tenant,
      tenant.entitlements,
    ),
  };
  const rows = await queries.contentDocuments.listContentDocumentRows(
    tenant.id,
    contentTitlePathsByType(CONTENT_SECTION_EDITORS[section].types),
    {},
    contentLanguages,
  );

  return toContentListPage(
    toContentListRows(rows, contentLanguages, (id) =>
      contentDocumentHref(listPath, id),
    ),
    query,
    locale,
  );
};
