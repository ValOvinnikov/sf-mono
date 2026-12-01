import {
  rule,
  type TContentRuleDescription,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

import { BRAND_VARIANT, type TBrandVariant } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

type TBrandVariantFieldOptions = {
  name?: string;
  default?: TBrandVariant;
  isHidden?: TFieldCondition;
  rules?: readonly TContentRuleDescription[];
};

export const brandVariantField = ({
  name = 'brandVariant',
  default: defaultValue = BRAND_VARIANT.PRIMARY,
  isHidden,
  rules = [rule.required()],
}: TBrandVariantFieldOptions = {}) =>
  dropdownField(name, BRAND_VARIANT, {
    default: defaultValue,
    isHidden,
    rules,
  });
