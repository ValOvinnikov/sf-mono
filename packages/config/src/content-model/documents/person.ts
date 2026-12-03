import {
  linkReferenceField,
  localizedImageField,
  PERSON_ROLE_FIELD,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  PERSON_TYPE,
} from '@shinefold/config/constants';

const NAME_MAX_LENGTH = 100;
const ROLE_MAX_LENGTH = 100;

export const personType = contentType({
  name: PERSON_TYPE,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  preview: { title: 'name', media: 'image' },
  fields: [
    field.string('name', {
      rules: [rule.required(), rule.max(NAME_MAX_LENGTH)],
    }),
    localizedImageField(),
    field.localized('bio', field.richText({ type: 'paragraphText' })),
    field.localized(PERSON_ROLE_FIELD, field.string(), {
      rules: [rule.maxLength(ROLE_MAX_LENGTH)],
    }),
    field.array('socialLinks', { of: [field.named('socialProfile')] }),
    linkReferenceField({ name: 'profilePage' }),
  ],
});
