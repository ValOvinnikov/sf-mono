import {
  embedUrlField,
  TITLE_FIELD,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import { CONTENT_RULE, CONTENT_TYPE_KIND } from '@shinefold/config/constants';

export const embedType = contentType({
  name: 'embed',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: TITLE_FIELD },
  fields: [
    embedUrlField(),
    field.localized(TITLE_FIELD, field.string(), {
      rules: [rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED)],
    }),
    field.localized('caption', field.string()),
  ],
});
