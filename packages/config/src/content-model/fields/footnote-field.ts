import { field, rule } from '@shinefold/config/content-model/format';

const FOOTNOTE_MAX_LENGTH = 120;

export const footnoteField = () =>
  field.localized('footnote', field.string(), {
    rules: [rule.maxLength(FOOTNOTE_MAX_LENGTH)],
  });
