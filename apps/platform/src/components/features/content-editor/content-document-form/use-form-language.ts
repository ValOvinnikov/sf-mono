import { useContentLanguage } from '@platform/context/content-language-provider';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useContext } from 'react';

import { ContentDocumentFormContext } from './content-document-form-context';

export const useFormLanguage = (
  { language }: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): TLocaleIsoCode => {
  const enclosingLanguage = useContext(ContentDocumentFormContext)?.language;
  const chosenLanguage = useContentLanguage()?.current;

  if (enclosingLanguage) return enclosingLanguage;

  return isString(language)
    ? contentRowLanguage(language, defaultLanguage)
    : (chosenLanguage ?? defaultLanguage);
};
