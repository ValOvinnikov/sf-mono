import { filledLocalizedStringField } from '@shinefold/config/content-model/fields';
import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, RULE_LEVEL } from '@shinefold/config/constants';

const VALUE_MAX_LENGTH = 8;
const LABEL_MAX_LENGTH = 48;

const valueField = filledLocalizedStringField('value', {
  maxLength: VALUE_MAX_LENGTH,
  level: RULE_LEVEL.WARNING,
});

export const statType = contentType({
  name: 'stat',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: valueField.name },
  fields: [
    valueField,
    filledLocalizedStringField('label', {
      maxLength: LABEL_MAX_LENGTH,
      level: RULE_LEVEL.WARNING,
    }),
    field.localized('description', field.string()),
  ],
});
