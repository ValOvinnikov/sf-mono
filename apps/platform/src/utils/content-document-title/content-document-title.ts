import type { TLocaleIsoCode } from '@shinefold/config/constants';
import {
  findContentType,
  readLocalizedString,
  TITLE_FIELD,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { mapToObj } from 'remeda';

export const contentPreviewTitlePath = (typeName: string): string => {
  const type = findContentType(typeName);

  return (type && 'preview' in type && type.preview?.title) || TITLE_FIELD;
};

export const contentTitlePathsByType = (
  types: readonly string[],
): Record<string, string> =>
  mapToObj(types, (type) => [type, contentPreviewTitlePath(type)]);

export const contentTitleText = (
  value: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> => {
  const title = isString(value) ? value : readLocalizedString(value, language);

  return title && hasLength(title.trim()) ? title : undefined;
};

export const contentDocumentTitle = (
  document: TContentValue & { _type: string },
  language: TLocaleIsoCode,
): TMaybeUndefined<string> =>
  contentTitleText(document[contentPreviewTitlePath(document._type)], language);
