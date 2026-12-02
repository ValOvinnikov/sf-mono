import { field, rule } from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { CONTENT_RULE, type TRuleLevel } from '@shinefold/config/constants';

type TFilledLocalizedStringFieldOptions = {
  maxLength?: number;
  level?: TRuleLevel;
};

export const filledLocalizedStringField = (
  name: string,
  { maxLength, level }: TFilledLocalizedStringFieldOptions = {},
) =>
  field.localized(name, field.string(), {
    rules: [
      rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
      ...(isUndefined(maxLength) ? [] : [rule.maxLength(maxLength, { level })]),
    ],
  });
