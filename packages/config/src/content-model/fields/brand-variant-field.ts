import {
  rule,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

import { BRAND_VARIANT, type TBrandVariant } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

type TBrandVariantFieldOptions = {
  name?: string;
  default?: TBrandVariant;
  isHidden?: TFieldCondition;
};

export const brandVariantField = ({
  name = 'brandVariant',
  default: defaultValue = BRAND_VARIANT.PRIMARY,
  isHidden,
}: TBrandVariantFieldOptions = {}) =>
  dropdownField(name, BRAND_VARIANT, {
    default: defaultValue,
    isHidden,
    rules: [rule.required()],
  });
