import {
  rule,
  type TFieldScope,
  type TOptionConst,
} from '@shinefold/config/content-model/format';

import type { TValueOf } from '@shinefold/config/utils';

import { dropdownField } from './tile-field';

export const VARIANT_FIELD = 'variant';

type TVariantFieldOptions<TOptions extends TOptionConst> = {
  values: TOptions;
  default: TValueOf<TOptions>;
  isRequired?: boolean;
};

export const variantField = <const TOptions extends TOptionConst>({
  values,
  default: defaultValue,
  isRequired = true,
}: TVariantFieldOptions<TOptions>) =>
  dropdownField(VARIANT_FIELD, values, {
    default: defaultValue,
    rules: isRequired ? [rule.required()] : [],
  });

export const isNotVariant =
  (variant: string) =>
  ({ parent }: TFieldScope): boolean =>
    parent[VARIANT_FIELD] !== variant;

export const isVariantDocument =
  (variant: string) =>
  ({ document }: TFieldScope): boolean =>
    document[VARIANT_FIELD] === variant;
