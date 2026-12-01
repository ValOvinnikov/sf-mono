import { field, rule } from '@shinefold/config/content-model/format';

export const articleContentField = () =>
  field.richText('content', { type: 'articleText', rules: [rule.required()] });
