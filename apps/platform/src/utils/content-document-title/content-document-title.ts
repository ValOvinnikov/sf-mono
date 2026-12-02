import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  findContentType,
  readLocalizedString,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

export const contentDocumentTitle = (
  document: TContentValue & { _type: string },
  language: TLocaleIsoCode,
): TMaybeUndefined<string> => {
  const type = findContentType(document._type);
  const titlePath = type && 'preview' in type ? type.preview?.title : undefined;
  const value = titlePath ? document[titlePath] : undefined;
  const title = isString(value) ? value : readLocalizedString(value, language);

  return title && hasLength(title.trim()) ? title : undefined;
};
