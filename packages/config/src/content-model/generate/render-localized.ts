import type { TLocalizableField } from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { FIELD_KIND } from '@shinefold/config/constants';

import { toLocalizedTypeName, toTypeName } from './type-name';
import type { TGeneratedTypes } from './type-source';

const LOCALIZED_SUFFIX_BY_KIND = {
  [FIELD_KIND.STRING]: 'String',
  [FIELD_KIND.TEXT]: 'Text',
  [FIELD_KIND.REFERENCE]: 'Reference',
} as const;

const localizedSuffix = (of: TLocalizableField): string => {
  if (of.kind !== FIELD_KIND.RICH_TEXT) {
    return LOCALIZED_SUFFIX_BY_KIND[of.kind];
  }

  if (!('type' in of)) {
    throw new Error('Localized rich text must name its rich-text type');
  }

  return toTypeName(of.type);
};

export const renderLocalized = (
  of: TLocalizableField,
  types: TGeneratedTypes,
  renderValue: (field: TLocalizableField) => string,
): string => {
  const suffix = localizedSuffix(of);
  const valueType = renderValue(of);
  const known = types.localized.get(suffix);

  if (!isUndefined(known) && known !== valueType) {
    throw new Error(
      `Localized ${suffix} values differ: ${known}, ${valueType}`,
    );
  }

  types.localized.set(suffix, valueType);

  return toLocalizedTypeName(suffix);
};
