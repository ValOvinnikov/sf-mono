import {
  linkReferenceField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
} from '@shinefold/config/constants';

export const testimonialBlockType = contentType({
  name: 'block_testimonial',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  preview: { title: TITLE_FIELD, media: 'image' },
  fields: [
    titleField(),
    field.string('name', { rules: [rule.required()] }),
    field.localized('quote', field.richText({ type: 'listedText' }), {
      rules: [rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED)],
    }),
    field.localized('role', field.string()),
    field.named('localizedImageWithAlt', { name: 'image' }),
    linkReferenceField(),
  ],
});
