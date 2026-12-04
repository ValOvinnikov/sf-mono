import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor';
import { usePathname } from '@platform/i18n/navigation';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useSearchParams } from 'next/navigation';

import { useContentDocumentForm } from './content-document-form-provider';

export const useLanguageFieldHref = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { defaultLanguage } = useContentDocumentForm().context;

  return (
    language: TLocaleIsoCode,
    fieldPath: TMaybeUndefined<TContentPath>,
  ): string => {
    const params = new URLSearchParams(searchParams.toString());

    if (fieldPath) {
      params.set(
        CONTENT_EDITOR_SEARCH_PARAM.FIELD,
        toContentPathKey(fieldPath),
      );
    }

    const query = params.toString();

    return withContentLanguageParam(
      query ? `${pathname}?${query}` : pathname,
      contentLanguageTag({ current: language, defaultLanguage }),
    );
  };
};
