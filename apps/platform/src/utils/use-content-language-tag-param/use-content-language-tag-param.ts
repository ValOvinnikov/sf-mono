import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import { knownContentLanguageTag } from '@platform/utils/content-language-param/content-language-param';
import { useSearchParams } from 'next/navigation';

export const useContentLanguageTagParam = () =>
  knownContentLanguageTag(
    useSearchParams().get(CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE),
  );
