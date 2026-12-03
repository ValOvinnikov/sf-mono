import {
  BUILT_IN_CONTENT_RULES,
  type TContentPath,
  type TContentProblem,
  type TBuiltInRule,
  type TContentRuleDescription,
  type TField,
  type TFieldScope,
  type TLookupRule,
  type TRuleFinding,
  type TTypeRule,
} from '@shinefold/config/content-model/format';
import { namedRuleChecks } from '@shinefold/config/content-model/rules';
import { isOneOf } from '@shinefold/utils/primitives';
import { isNullish } from 'remeda';

import { builtInRuleChecks } from './built-in-rules';
import { checkReferenceType } from './reference-type';

type TLocalContentRule = Exclude<TContentRuleDescription, TLookupRule>;

type TLocalTypeRule = Exclude<TTypeRule, TLookupRule>;

const findCustomProblems = (
  rule: TLocalTypeRule,
  scope: TFieldScope,
): readonly TRuleFinding[] => {
  if ('isValid' in rule) {
    return rule.isValid(scope) ? [] : [{}];
  }

  const params = rule.params ?? {};

  return namedRuleChecks[rule.code]({ ...scope, params }).map((finding) => ({
    ...finding,
    params: { ...params, ...finding.params },
  }));
};

const isBuiltInRule = (rule: TLocalContentRule): rule is TBuiltInRule =>
  !('isValid' in rule) && isOneOf(BUILT_IN_CONTENT_RULES, rule.code);

const findRuleProblems = (
  rule: TLocalContentRule,
  field: TField,
  scope: TFieldScope,
): readonly TRuleFinding[] => {
  if (!isBuiltInRule(rule)) {
    return findCustomProblems(rule, scope);
  }

  const limit = 'limit' in rule ? rule.limit : 0;

  return builtInRuleChecks[rule.code](field, scope.value, limit);
};

const toProblems = (
  { level, code }: TLocalContentRule,
  findings: readonly TRuleFinding[],
  path: TContentPath,
): TContentProblem[] =>
  findings.map((finding) => ({
    path: [...path, ...(finding.path ?? [])],
    level,
    code,
    params: finding.params ?? {},
  }));

export const checkRules = (
  field: TField,
  scope: TFieldScope,
  path: TContentPath,
): TContentProblem[] => [
  ...(field.rules ?? []).flatMap((rule) =>
    'lookup' in rule
      ? []
      : toProblems(rule, findRuleProblems(rule, field, scope), path),
  ),
  ...checkReferenceType(field, scope.value, scope.context, path),
];

export const checkTypeRules = (
  rules: readonly TTypeRule[],
  scope: TFieldScope,
  path: TContentPath,
): TContentProblem[] =>
  isNullish(scope.value)
    ? []
    : rules.flatMap((rule) =>
        'lookup' in rule
          ? []
          : toProblems(rule, findCustomProblems(rule, scope), path),
      );
