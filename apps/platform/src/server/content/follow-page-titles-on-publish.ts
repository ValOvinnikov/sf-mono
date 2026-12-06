import 'server-only';

import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { pageTemplateName } from '@platform/utils/page-template-name/page-template-name';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { getTranslations } from 'next-intl/server';
import { isEmpty } from 'remeda';

import { renameOwnPageTemplate } from './rename-own-page-template';

type TPublishedPage = {
  before: TMaybeUndefined<TContentDocument>;
  after: TContentDocument;
};

const followPageTitles = async (
  tenantId: string,
  userId: string,
  documents: readonly TPublishedPage[],
): Promise<void> => {
  const pages = documents.filter(
    ({ after }) => after._type === ADDED_PAGE_TYPE,
  );
  if (isEmpty(pages)) return;

  const [t, locales] = await Promise.all([
    getTranslations('templateList.pageTemplateName'),
    queries.tenants.getTenantLocales(tenantId),
  ]);
  if (!locales) return;

  await Promise.all(
    pages.map(async ({ before, after }) => {
      const templateId = readReferenceId(after[TEMPLATE_FIELD]);
      const language = contentRowLanguage(
        after.language,
        locales.defaultLocale,
      );
      const from = pageTemplateName(
        t,
        before && contentDocumentTitle(before, language),
      );
      const to = pageTemplateName(t, contentDocumentTitle(after, language));
      if (
        !templateId ||
        from === to ||
        (before && readReferenceId(before[TEMPLATE_FIELD]) !== templateId)
      ) {
        return;
      }

      try {
        await renameOwnPageTemplate({ tenantId, userId, templateId, from, to });
      } catch (error) {
        logger.error(CONTENT_DOCUMENT_LOG.TEMPLATE_RENAME_FAILED, {
          tenantId,
          documentId: templateId,
          ...toLoggableError(error),
        });
      }
    }),
  );
};

export const followPageTitlesOnPublish = async (
  tenantId: string,
  userId: string,
  documents: readonly TPublishedPage[],
): Promise<void> => {
  try {
    await followPageTitles(tenantId, userId, documents);
  } catch (error) {
    logger.error(CONTENT_DOCUMENT_LOG.TEMPLATE_RENAME_FAILED, {
      tenantId,
      ...toLoggableError(error),
    });
  }
};
