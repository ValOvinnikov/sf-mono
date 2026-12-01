import {
  field,
  rule,
  type TContentRuleDescription,
} from '@shinefold/config/content-model/format';

import { TITLE_FIELD } from './title-field';

type TSlugFieldOptions = {
  urlPreview?: string;
  rules?: readonly TContentRuleDescription[];
};

export const slugField = ({ urlPreview, rules = [] }: TSlugFieldOptions = {}) =>
  field.slug('slug', {
    source: TITLE_FIELD,
    urlPreview,
    rules: [rule.required(), ...rules],
  });
