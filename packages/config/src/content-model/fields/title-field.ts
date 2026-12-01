import {
  field,
  rule,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

type TTitleFieldOptions = { default?: string; isReadOnly?: TFieldCondition };

export const titleField = (options: TTitleFieldOptions = {}) =>
  field.string('title', { rules: [rule.required()], ...options });
