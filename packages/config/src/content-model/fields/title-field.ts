import {
  field,
  rule,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

export const TITLE_FIELD = 'title';

type TTitleFieldOptions = { default?: string; isReadOnly?: TFieldCondition };

export const titleField = (options: TTitleFieldOptions = {}) =>
  field.string(TITLE_FIELD, { rules: [rule.required()], ...options });
