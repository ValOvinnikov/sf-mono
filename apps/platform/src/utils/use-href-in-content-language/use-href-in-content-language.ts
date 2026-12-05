import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { usePathname } from '@platform/i18n/navigation';
import {
  chosenContentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useSearchParams } from 'next/navigation';

export const useHrefInContentLanguage = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageLanguage = useContentLanguage()?.pageLanguage;

  return (language: TLocaleIsoCode, defaultLanguage: TLocaleIsoCode) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(CONTENT_EDITOR_SEARCH_PARAM.FIELD);
    const query = params.toString();

    return withContentLanguageParam(
      query ? `${pathname}?${query}` : pathname,
      chosenContentLanguageTag({ defaultLanguage, pageLanguage }, language),
    );
  };
};
