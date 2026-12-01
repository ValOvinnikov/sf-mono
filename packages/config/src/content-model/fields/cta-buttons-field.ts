import {
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';

import { CONTENT_RULE, CTA_ACTION_VARIANT } from '@shinefold/config/constants';

const toVariants = (value: unknown): readonly unknown[] =>
  Array.isArray(value)
    ? value.map((member: { variant?: unknown }) => member.variant)
    : [];

const hasRepeatedVariant = (variants: readonly unknown[]): boolean => {
  const set = variants.filter(Boolean);

  return new Set(set).size !== set.length;
};

export const isEachActionVariantUnique = ({ value }: TFieldScope): boolean =>
  !hasRepeatedVariant(toVariants(value));

export const isPrimaryActionFirst = ({ value }: TFieldScope): boolean => {
  const variants = toVariants(value);

  return (
    hasRepeatedVariant(variants) ||
    variants.indexOf(CTA_ACTION_VARIANT.PRIMARY) <= 0
  );
};

type TCtaButtonsFieldOptions = { min?: number; max?: number };

export const ctaButtonsField = ({
  min = 0,
  max = 2,
}: TCtaButtonsFieldOptions = {}) =>
  field.array('ctaButtons', {
    of: [field.named('ctaButton')],
    rules: [
      rule.min(min),
      rule.max(max),
      rule.local(
        CONTENT_RULE.CTA_ACTION_VARIANT_UNIQUE,
        isEachActionVariantUnique,
      ),
      rule.local(CONTENT_RULE.CTA_PRIMARY_ACTION_FIRST, isPrimaryActionFirst),
    ],
  });
