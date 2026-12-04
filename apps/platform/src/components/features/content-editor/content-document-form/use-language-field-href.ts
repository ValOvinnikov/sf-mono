import { contentFieldHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { useHrefInContentLanguage } from '@platform/utils/use-href-in-content-language/use-href-in-content-language';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { useContentDocumentForm } from './content-document-form-provider';

export const useLanguageFieldHref = () => {
  const hrefIn = useHrefInContentLanguage();
  const { defaultLanguage } = useContentDocumentForm().context;

  return (
    language: TLocaleIsoCode,
    fieldPath: TMaybeUndefined<TContentPath>,
  ): string => {
    const href = hrefIn(language, defaultLanguage);

    return fieldPath
      ? contentFieldHref(href, toContentPathKey(fieldPath))
      : href;
  };
};
