import {
  CONTENT_TYPE_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  findContentType,
  findMissingLocalizedPaths,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { fromEntries } from 'remeda';

type TUntranslatedLanguages = {
  defaultLanguage: TLocaleIsoCode;
  offered: readonly TLocaleIsoCode[];
};

export const untranslatedFieldCounts = (
  document: TContentDocument,
  { defaultLanguage, offered }: TUntranslatedLanguages,
): Partial<Record<TLocaleIsoCode, number>> => {
  const type = findContentType(document._type);

  if (
    isString(document.language) ||
    type?.kind !== CONTENT_TYPE_KIND.DOCUMENT
  ) {
    return {};
  }

  return fromEntries(
    offered
      .filter((language) => language !== defaultLanguage)
      .map(
        (language) =>
          [
            language,
            findMissingLocalizedPaths(document, type, {
              defaultLanguage,
              language,
              findType: findContentType,
            }).length,
          ] as const,
      )
      .filter(([, count]) => count > 0),
  );
};
