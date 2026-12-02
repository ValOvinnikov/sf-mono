import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';

const FEATURE_TEXT_MAX_LENGTH = 80;
const TRUST_CUE_TEXT_MAX_LENGTH = 40;

const shortTextField = (maxLength: number) =>
  field.localized('text', field.string(), {
    rules: [rule.maxLength(maxLength)],
  });

const featureTextField = shortTextField(FEATURE_TEXT_MAX_LENGTH);

const trustCueTextField = shortTextField(TRUST_CUE_TEXT_MAX_LENGTH);

export const pricingFeatureType = contentType({
  name: 'pricingFeature',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: featureTextField.name },
  fields: [featureTextField],
});

export const newsletterTrustCueType = contentType({
  name: 'newsletterTrustCue',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: trustCueTextField.name },
  fields: [trustCueTextField],
});
