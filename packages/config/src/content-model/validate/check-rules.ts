import {
  BUILT_IN_CONTENT_RULES,
  type TContentPath,
  type TContentProblem,
  type TContentRuleDescription,
  type TField,
  type TFieldScope,
  type TLookupRule,
  type TRuleFinding,
} from '@shinefold/config/content-model/format';
import { namedRuleChecks } from '@shinefold/config/content-model/rules';
import { isOneOf } from '@shinefold/utils/primitives';

import { builtInRuleChecks } from './built-in-rules';

type TLocalContentRule = Exclude<TContentRuleDescription, TLookupRule>;

const findRuleProblems = (
  rule: TLocalContentRule,
  field: TField,
  scope: TFieldScope,
): readonly TRuleFinding[] => {
  if ('isValid' in rule) {
    return rule.isValid(scope) ? [] : [{}];
  }

  if (isOneOf(BUILT_IN_CONTENT_RULES, rule.code)) {
    const limit = 'limit' in rule ? rule.limit : 0;

    return builtInRuleChecks[rule.code](field, scope.value, limit);
  }

  const params = 'params' in rule ? (rule.params ?? {}) : {};

  return namedRuleChecks[rule.code]({ ...scope, params }).map((finding) => ({
    ...finding,
    params: { ...params, ...finding.params },
  }));
};

export const checkRules = (
  field: TField,
  scope: TFieldScope,
  path: TContentPath,
): TContentProblem[] =>
  (field.rules ?? []).flatMap((rule) =>
    'lookup' in rule
      ? []
      : findRuleProblems(rule, field, scope).map((finding) => ({
          path: [...path, ...(finding.path ?? [])],
          level: rule.level,
          code: rule.code,
          params: finding.params ?? {},
        })),
  );
