import { field, rule } from '@shinefold/config/content-model/format';

import { RULE_LEVEL, type TRuleLevel } from '@shinefold/config/constants';

const FOOTNOTE_MAX_LENGTH = 120;

type TFootnoteFieldOptions = { maxLength?: number; level?: TRuleLevel };

export const footnoteField = ({
  maxLength = FOOTNOTE_MAX_LENGTH,
  level = RULE_LEVEL.ERROR,
}: TFootnoteFieldOptions = {}) =>
  field.localized('footnote', field.string(), {
    rules: [rule.maxLength(maxLength, { level })],
  });
