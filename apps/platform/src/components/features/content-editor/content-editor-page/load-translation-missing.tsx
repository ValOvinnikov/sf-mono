import {
  TranslationMissing,
  type TTranslationMissingProps,
} from '@platform/components/features/content-editor/translation-missing/translation-missing';
import type { TTranslationSource } from '@platform/components/features/content-editor/translation-missing/translation-source';
import type { TContentLanguageState } from '@platform/context/content-language-provider';
import type { TPageTranslations } from '@platform/server/content/load-page-translations';
import { openPageTranslation } from '@platform/server/content/open-page-translation';
import { loadContentTitle } from '@platform/server/content-editor/load-content-title';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

type TLoadTranslationMissingInput = Pick<
  TTranslationMissingProps,
  'isArchived' | 'back'
> & {
  translations: TMaybeUndefined<TPageTranslations>;
  languageState: TContentLanguageState;
  document: TContentDocument;
  source: Omit<TTranslationSource, 'language'>;
  listPath: string;
};

export const loadTranslationMissing = async ({
  translations,
  languageState,
  document,
  source,
  listPath,
  ...props
}: TLoadTranslationMissingInput) => {
  const state =
    translations &&
    openPageTranslation(translations, languageState, (versionId) =>
      contentDocumentHref(listPath, versionId),
    );
  if (!translations || !state) return undefined;

  const { language } = translations;

  return (
    <TranslationMissing
      title={await loadContentTitle(
        contentDocumentTitle(document, language),
        document._type,
      )}
      source={{ ...source, language }}
      state={state}
      {...props}
    />
  );
};
