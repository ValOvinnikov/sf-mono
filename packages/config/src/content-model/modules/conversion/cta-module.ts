import {
  alignmentFields,
  brandVariantField,
  CARDS_FIELDSET,
  cardsFieldsetFields,
  contentPositionFields,
  ctaButtonsField,
  ctaLayoutField,
  eyebrowField,
  footnoteField,
  isNotVariant,
  isVariantDocument,
  mediaOrderField,
  moduleAppearance,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
  variantField,
  variantImageField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { values } from 'remeda';

import {
  BRAND_VARIANT,
  CONTENT_ALIGNMENT,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  CTA_VARIANT,
  DOCUMENT_KIND,
  MEDIA_ORDER,
  MODULE_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';

import { isCtaBandToneContrasting } from './cta-band-tone';

export const ctaModule = contentType({
  name: 'module_cta',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.CONVERSION,
  preview: { title: TITLE_FIELD },
  ...moduleAppearance({
    fieldsets: [
      { ...CARDS_FIELDSET, isHidden: isVariantDocument(CTA_VARIANT.BANNER) },
    ],
    content: [
      titleField(),
      moduleHeadingBlockField(),
      eyebrowField(),
      variantImageField({
        code: CONTENT_RULE.CTA_IMAGE_REQUIRED,
        variantsNeedingImage: [CTA_VARIANT.BANNER, CTA_VARIANT.SPLIT],
      }),
      field.localized('content', field.richText({ type: 'listedText' })),
      ctaButtonsField(),
      footnoteField(),
    ],
    appearance: [
      variantField({ values: CTA_VARIANT, default: CTA_VARIANT.CALLOUT }),
      brandVariantField({ default: BRAND_VARIANT.SECONDARY }),
      brandVariantField({
        name: 'bandTone',
        default: BRAND_VARIANT.PRIMARY,
        isHidden: isVariantDocument(CTA_VARIANT.BANNER),
        rules: [
          rule.required(),
          rule.local(
            CONTENT_RULE.CTA_BAND_TONE_CONTRASTS,
            isCtaBandToneContrasting,
            { level: RULE_LEVEL.WARNING },
          ),
        ],
      }),
      ...alignmentFields({ allow: values(CONTENT_ALIGNMENT) }),
      ...contentPositionFields({
        splitValue: CTA_VARIANT.SPLIT,
        bannerValue: CTA_VARIANT.BANNER,
      }),
      mediaOrderField({
        name: 'mobileMediaOrder',
        default: MEDIA_ORDER.LAST,
        isHidden: isNotVariant(CTA_VARIANT.SPLIT),
      }),
      ...cardsFieldsetFields(false),
      ctaLayoutField(),
    ],
  }),
});
