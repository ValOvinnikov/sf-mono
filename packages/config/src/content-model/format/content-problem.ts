import {
  hasLength,
  isPlainObject,
  isString,
} from '@shinefold/utils/primitives';

import type { TContentRule, TRuleLevel } from '@shinefold/config/constants';

import type { TFieldScope } from './content-model-context';
import type { TContentRuleParams } from './rule';

type TContentPathSegment = string | number | { _key: string };

export type TContentPath = readonly TContentPathSegment[];

export type TContentProblem = {
  path: TContentPath;
  level: TRuleLevel;
  code: TContentRule;
  params: TContentRuleParams;
};

export type TRuleFinding = { path?: TContentPath; params?: TContentRuleParams };

export type TRuleScope = TFieldScope & { params: TContentRuleParams };

export type TRuleCheck = (scope: TRuleScope) => readonly TRuleFinding[];

export const reportWhen = (
  isProblem: boolean,
  params?: TContentRuleParams,
): readonly TRuleFinding[] => (isProblem ? [{ params }] : []);

export const readMembers = (value: unknown): readonly unknown[] =>
  Array.isArray(value) ? value : [];

export const readObject = (
  value: unknown,
): Readonly<Record<string, unknown>> => (isPlainObject(value) ? value : {});

export const getMemberSegment = (
  member: unknown,
  index: number,
): TContentPathSegment => {
  const { _key: key } = readObject(member);

  return isString(key) && hasLength(key) ? { _key: key } : index;
};
