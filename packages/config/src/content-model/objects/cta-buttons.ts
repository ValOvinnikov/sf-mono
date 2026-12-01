import {
  dropdownField,
  linkReferenceField,
} from '@shinefold/config/content-model/fields';
import { contentType, rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  CTA_ACTION_APPEARANCE,
  CTA_ACTION_VARIANT,
  type TCtaActionVariant,
} from '@shinefold/config/constants';

type TCtaButtonTypeOptions = {
  name: string;
  variant: TCtaActionVariant;
  isVariantHidden?: true;
  isLinkRequired: boolean;
};

const ctaButtonType = ({
  name,
  variant,
  isVariantHidden,
  isLinkRequired,
}: TCtaButtonTypeOptions) =>
  contentType({
    name,
    kind: CONTENT_TYPE_KIND.OBJECT,
    fields: [
      dropdownField('variant', CTA_ACTION_VARIANT, {
        default: variant,
        isHidden: isVariantHidden,
        rules: [rule.required()],
      }),
      dropdownField('appearance', CTA_ACTION_APPEARANCE, {
        default: CTA_ACTION_APPEARANCE.CONTAINED,
      }),
      linkReferenceField({ isRequired: isLinkRequired }),
    ],
  });

export const primaryCtaButtonType = ctaButtonType({
  name: 'ctaButton',
  variant: CTA_ACTION_VARIANT.PRIMARY,
  isLinkRequired: true,
});

export const secondaryCtaButtonType = ctaButtonType({
  name: 'ctaSecondaryButton',
  variant: CTA_ACTION_VARIANT.SECONDARY,
  isVariantHidden: true,
  isLinkRequired: false,
});
