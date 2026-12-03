import type { TLocalizableField } from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { toLocalizedSuffix, toLocalizedTypeName } from './type-name';
import type { TGeneratedTypes } from './type-source';

export const renderLocalized = (
  of: TLocalizableField,
  types: TGeneratedTypes,
  renderValue: (field: TLocalizableField) => string,
): string => {
  const suffix = toLocalizedSuffix(of);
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
