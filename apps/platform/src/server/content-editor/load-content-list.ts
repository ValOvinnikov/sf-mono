import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import { contentTitlePathsByType } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  type TContentListPage,
  toContentListPage,
} from '@platform/utils/content-list-page/content-list-page';
import {
  contentListHref,
  type TContentListQuery,
  type TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { toContentListRows } from '@platform/utils/content-list-row/content-list-row';
import { contentListValuesByType } from '@platform/utils/content-list-values/content-list-values';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { getLocale, getTranslations } from 'next-intl/server';
import { mapToObj } from 'remeda';

const TOPIC_TYPES = CONTENT_SECTION_EDITORS[CONTENT_SECTION.TOPICS].types;

const loadTopicTitles = async (
  tenantId: string,
  section: TEditableContentSection,
): Promise<Record<string, unknown>> => {
  if (section !== CONTENT_SECTION.POSTS) {
    return {};
  }

  const topics = await queries.contentDocuments.listContentDocumentRows(
    tenantId,
    contentTitlePathsByType(TOPIC_TYPES),
  );

  return mapToObj(topics, ({ id, title }) => [id, title]);
};

export const loadContentList = async (
  tenant: TPlatformTenant,
  { section, listPath }: TContentListTarget,
  query: TContentListQuery,
  shownLanguage: TLocaleIsoCode,
): Promise<TContentListPage> => {
  const contentLanguages = tenantContentLanguages(tenant);
  const { defaultLanguage, languages } = contentLanguages;
  const [rows, topicTitles, locale, tEditor, tModel] = await Promise.all([
    queries.contentDocuments.listContentDocumentRows(
      tenant.id,
      contentTitlePathsByType(CONTENT_SECTION_EDITORS[section].types),
      contentListValuesByType(section),
      contentLanguages,
    ),
    loadTopicTitles(tenant.id, section),
    getLocale(),
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);

  return toContentListPage(
    toContentListRows(
      rows,
      { ...contentLanguages, shownLanguage },
      (id) => contentListHref(contentDocumentHref(listPath, id), query),
      topicTitles,
    ),
    query,
    {
      locale,
      untitledTitle: (type) => untitledContentTitle(tEditor, tModel, type),
      defaultLanguage,
      shownLanguage,
      isMultilingual:
        hasArrayGotMultipleItems(languages) &&
        section !== CONTENT_SECTION.REDIRECTS,
    },
  );
};
