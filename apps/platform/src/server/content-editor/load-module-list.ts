import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { listModuleUses } from '@platform/server/content-editor/load-module-section-uses';
import {
  MODULE_PLACE_TITLE_PATHS,
  toModuleUses,
} from '@platform/server/content-editor/module-uses';
import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import { contentTitlePathsByType } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { moduleTypeLock } from '@platform/utils/content-field-lock/content-field-lock';
import { toContentListRows } from '@platform/utils/content-list-row/content-list-row';
import {
  type TModuleListPage,
  toModuleListPage,
} from '@platform/utils/module-list-page/module-list-page';
import {
  moduleListHref,
  type TModuleListQuery,
} from '@platform/utils/module-list-query/module-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { getLocale, getTranslations } from 'next-intl/server';

const MODULE_TYPES = CONTENT_SECTION_EDITORS[CONTENT_SECTION.MODULES].types;

type TModuleListScope = {
  listPath: string;
  query: TModuleListQuery;
  shownLanguage: TLocaleIsoCode;
  modelContext: TContentModelContext;
};

export const loadModuleList = async (
  tenant: TPlatformTenant,
  { listPath, query, shownLanguage, modelContext }: TModuleListScope,
): Promise<TModuleListPage> => {
  const contentLanguages = tenantContentLanguages(tenant);
  const [documentRows, locale, tEditor, tModel] = await Promise.all([
    queries.contentDocuments.listContentDocumentRows(
      tenant.id,
      contentTitlePathsByType(MODULE_TYPES),
      undefined,
      contentLanguages,
    ),
    getLocale(),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);
  const uses = await listModuleUses(
    tenant.id,
    documentRows.map(({ id }) => id),
    CONTENT_COPY.DRAFT,
    MODULE_PLACE_TITLE_PATHS,
  );
  const rows = toContentListRows(
    documentRows,
    { ...contentLanguages, shownLanguage },
    (id) => moduleListHref(contentDocumentHref(listPath, id), query),
  ).map((row) => ({
    ...row,
    uses: toModuleUses(uses[row.id], shownLanguage),
    lock: moduleTypeLock(row.type, modelContext),
  }));

  return toModuleListPage(rows, query, {
    locale,
    untitledTitle: (type) => untitledContentTitle(tEditor, tModel, type),
    isMultilingual: hasArrayGotMultipleItems(contentLanguages.languages),
  });
};
