import {
  rule,
  type TContentRuleDescription,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

import { BRAND_VARIANT, type TBrandVariant } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

export const BRAND_VARIANT_FIELD = 'brandVariant';

type TBrandVariantFieldOptions = {
  name?: string;
  default?: TBrandVariant;
  isHidden?: TFieldCondition;
  rules?: readonly TContentRuleDescription[];
};

export const brandVariantField = ({
  name = BRAND_VARIANT_FIELD,
  default: defaultValue = BRAND_VARIANT.PRIMARY,
  isHidden,
  rules = [rule.required()],
}: TBrandVariantFieldOptions = {}) =>
  dropdownField(name, BRAND_VARIANT, {
    default: defaultValue,
    isHidden,
    rules,
  });
