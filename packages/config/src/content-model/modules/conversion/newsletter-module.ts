import {
  alignmentFields,
  brandVariantField,
  isVariantDocument,
  layoutField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
  variantField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
  NEWSLETTER_VARIANT,
} from '@shinefold/config/constants';

const TRUST_CUES_MAX = 2;

const isCompact = isVariantDocument(NEWSLETTER_VARIANT.COMPACT);

export const newsletterModule = contentType({
  name: 'module_newsletter',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.CONVERSION,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    variantField({
      values: NEWSLETTER_VARIANT,
      default: NEWSLETTER_VARIANT.FULL,
      isRequired: false,
    }),
    moduleHeadingBlockField(),
    field.localized('content', field.text(), { isHidden: isCompact }),
    field.array('trustCues', {
      of: [field.named('newsletterTrustCue')],
      isHidden: isCompact,
      rules: [rule.max(TRUST_CUES_MAX)],
    }),
    ...alignmentFields(),
    layoutField(),
  ],
});
