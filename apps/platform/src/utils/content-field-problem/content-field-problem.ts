import {
  startsWithContentPath,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import {
  CONTENT_RULE,
  isContentLookupRule,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export const isErrorProblem = ({ level }: TContentProblem): boolean =>
  level === RULE_LEVEL.ERROR;

export const isPublishOnlyProblem = (problem: TContentProblem): boolean =>
  isContentLookupRule(problem.code) ||
  (problem.code === CONTENT_RULE.MODULES_ENTITLED && isErrorProblem(problem));

const isAtField = (
  problemPath: TContentPath,
  fieldPath: TContentPath,
  isContainer: boolean,
): boolean =>
  startsWithContentPath(problemPath, fieldPath) &&
  (!isContainer || !problemPath.slice(fieldPath.length).some(isString));

export const findContentFieldProblem = (
  problems: readonly TContentProblem[],
  fieldPath: TContentPath,
  isContainer: boolean,
): TMaybeUndefined<TContentProblem> => {
  const fieldProblems = problems.filter(({ path }) =>
    isAtField(path, fieldPath, isContainer),
  );

  return fieldProblems.find(isErrorProblem) ?? fieldProblems[0];
};

export const findMemberProblem = (
  problems: readonly TContentProblem[],
  memberPath: TContentPath,
): TMaybeUndefined<TContentProblem> =>
  problems.find(
    (problem) =>
      isErrorProblem(problem) &&
      startsWithContentPath(problem.path, memberPath),
  );

export const findMemberWarning = (
  problems: readonly TContentProblem[],
  memberPath: TContentPath,
): TMaybeUndefined<TContentProblem> =>
  problems.find(
    ({ level, path }) =>
      level === RULE_LEVEL.WARNING &&
      toContentPathKey(path) === toContentPathKey(memberPath),
  );
