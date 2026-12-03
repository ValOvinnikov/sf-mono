import { CONTENT_RULE } from '@shinefold/config/constants';
import { isLookupRule, type TField } from '@shinefold/config/content-model';

export const isContentFieldRequired = ({ rules = [] }: TField): boolean =>
  rules.some(
    (rule) => !isLookupRule(rule) && rule.code === CONTENT_RULE.REQUIRED,
  );
