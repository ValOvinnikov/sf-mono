import 'server-only';

import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TPageLanguage } from '@platform/utils/link-page-languages/link-page-languages';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

export const listPageLanguages = async (
  tenantId: string,
  pageId: string,
  defaultLanguage: TLocaleIsoCode,
): Promise<TPageLanguage[]> => {
  const translations =
    await queries.contentDocuments.listContentDocumentTranslations(
      tenantId,
      pageId,
    );

  return translations
    .filter(({ isInTrash }) => !isInTrash)
    .map(({ language, hasPublished }) => ({
      language: contentRowLanguage(language, defaultLanguage),
      isPublished: hasPublished,
    }));
};
