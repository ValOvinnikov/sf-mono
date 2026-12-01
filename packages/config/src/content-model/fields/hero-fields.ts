import {
  field,
  rule,
  type TFieldCondition,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { isPlainObject } from '@shinefold/utils/primitives';

import {
  BRAND_VARIANT,
  CONTENT_ALIGNMENT,
  CONTENT_RULE,
  HERO_VARIANT,
  MEDIA_ORDER,
} from '@shinefold/config/constants';

import { alignmentFields } from './alignment-fields';
import { brandVariantField } from './brand-variant-field';
import { contentPositionFields } from './content-position-fields';
import { HERO_FIELDSET_CONTENT_POSITION } from './hero-fieldsets';
import { mediaOrderField } from './media-order-field';
import { isNotVariant, VARIANT_FIELD, variantField } from './variant-field';

const VARIANTS_NEEDING_IMAGE: readonly unknown[] = [
  HERO_VARIANT.SPLIT,
  HERO_VARIANT.BANNER,
];

export const heroField = ({ allow }: { allow: readonly string[] }) =>
  field.reference('hero', { to: allow });

export const isHeroImageSetForVariant = ({
  parent,
  value,
}: TFieldScope): boolean =>
  (isPlainObject(value) && Boolean(value['asset'])) ||
  !VARIANTS_NEEDING_IMAGE.includes(parent[VARIANT_FIELD]);

export const heroEyebrowField = ({
  isHidden,
}: { isHidden?: TFieldCondition } = {}) =>
  field.localized('eyebrow', field.string(), { isHidden });

export const heroImageField = () =>
  field.named('localizedImageWithAlt', {
    name: 'image',
    rules: [
      rule.local(CONTENT_RULE.HERO_IMAGE_REQUIRED, isHeroImageSetForVariant),
    ],
  });

export const heroBackgroundAndShapeFields = () => [
  brandVariantField({ default: BRAND_VARIANT.BRAND_PRIMARY }),
  variantField({ values: HERO_VARIANT, default: HERO_VARIANT.SPLIT }),
];

export const heroContentPositionFields = () => [
  ...alignmentFields({
    allow: Object.values(CONTENT_ALIGNMENT),
    fieldset: HERO_FIELDSET_CONTENT_POSITION,
  }),
  ...contentPositionFields({
    splitValue: HERO_VARIANT.SPLIT,
    bannerValue: HERO_VARIANT.BANNER,
    fieldset: HERO_FIELDSET_CONTENT_POSITION,
  }),
];

export const heroMediaOrderSplitField = () =>
  mediaOrderField({
    name: 'mediaOrderSplit',
    default: MEDIA_ORDER.LAST,
    isHidden: isNotVariant(HERO_VARIANT.SPLIT),
  });

export const heroMediaOrderStackedField = () =>
  mediaOrderField({
    name: 'mediaOrderStacked',
    default: MEDIA_ORDER.LAST,
    isHidden: isNotVariant(HERO_VARIANT.STACKED),
  });
