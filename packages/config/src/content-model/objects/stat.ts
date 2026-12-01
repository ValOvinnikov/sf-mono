import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';

const VALUE_MAX_LENGTH = 8;
const LABEL_MAX_LENGTH = 48;

const filledWithin = (name: string, maxLength: number) =>
  field.localized(name, field.string(), {
    rules: [
      rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
      rule.maxLength(maxLength, { level: RULE_LEVEL.WARNING }),
    ],
  });

const valueField = filledWithin('value', VALUE_MAX_LENGTH);

export const statType = contentType({
  name: 'stat',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: valueField.name },
  fields: [
    valueField,
    filledWithin('label', LABEL_MAX_LENGTH),
    field.localized('description', field.string()),
  ],
});
