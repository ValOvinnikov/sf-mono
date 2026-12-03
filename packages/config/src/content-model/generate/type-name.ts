import type { TLocalizableField } from '@shinefold/config/content-model/format';

import { FIELD_KIND } from '@shinefold/config/constants';

const LOCALIZED_TYPE_PREFIX = 'InternationalizedArray';

export const toTypeName = (name: string): string =>
  name
    .split('.')
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join('');

export const toReferenceTypeName = (target: string): string =>
  `${toTypeName(target)}Reference`;

export const toLocalizedTypeName = (suffix: string): string =>
  `${LOCALIZED_TYPE_PREFIX}${suffix}`;

export const toLocalizedValueTypeName = (suffix: string): string =>
  `${toLocalizedTypeName(suffix)}Value`;

export const toLocalizedValueTypeValue = (suffix: string): string => {
  const typeName = toLocalizedValueTypeName(suffix);

  return `${typeName.charAt(0).toLowerCase()}${typeName.slice(1)}`;
};

const LOCALIZED_SUFFIX_BY_KIND = {
  [FIELD_KIND.STRING]: 'String',
  [FIELD_KIND.TEXT]: 'Text',
  [FIELD_KIND.REFERENCE]: 'Reference',
} as const;

export const toLocalizedSuffix = (of: TLocalizableField): string => {
  if (of.kind !== FIELD_KIND.RICH_TEXT) {
    return LOCALIZED_SUFFIX_BY_KIND[of.kind];
  }

  if (!('type' in of)) {
    throw new Error('Localized rich text must name its rich-text type');
  }

  return toTypeName(of.type);
};
