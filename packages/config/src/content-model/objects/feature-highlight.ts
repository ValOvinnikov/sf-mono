import {
  filledLocalizedStringField,
  localizedImageField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { listedTextType } from '@shinefold/config/content-model/rich-text/listed-text';

import { CONTENT_RULE, CONTENT_TYPE_KIND } from '@shinefold/config/constants';

import { secondaryCtaButtonType } from './cta-buttons';

const headingField = filledLocalizedStringField('heading');

const imageField = localizedImageField({ rules: [rule.required()] });

export const featureHighlightType = contentType({
  name: 'featureHighlight',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: headingField.name, media: imageField.name },
  fields: [
    headingField,
    field.localized('body', field.richText({ type: listedTextType.name }), {
      rules: [rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED)],
    }),
    imageField,
    field.named(secondaryCtaButtonType.name, { name: 'action' }),
  ],
});
