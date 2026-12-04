import 'server-only';

import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

export const listPageLanguages = async (
  tenantId: string,
  pageId: string,
  defaultLanguage: TLocaleIsoCode,
): Promise<TLocaleIsoCode[]> => {
  const translations =
    await queries.contentDocuments.listContentDocumentTranslations(
      tenantId,
      pageId,
    );

  return translations
    .filter(({ isInTrash }) => !isInTrash)
    .map(({ language }) => contentRowLanguage(language, defaultLanguage));
};
