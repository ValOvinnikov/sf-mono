import {
  field,
  rule,
  type TContentRuleDescription,
} from '@shinefold/config/content-model/format';

type TSlugFieldOptions = {
  urlPreview?: string;
  rules?: readonly TContentRuleDescription[];
};

export const slugField = ({ urlPreview, rules = [] }: TSlugFieldOptions = {}) =>
  field.slug('slug', {
    source: 'title',
    urlPreview,
    rules: [rule.required(), ...rules],
  });
