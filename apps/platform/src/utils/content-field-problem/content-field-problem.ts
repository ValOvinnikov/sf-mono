import { startsWithContentPath } from '@platform/utils/content-path/content-path';
import { RULE_LEVEL } from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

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

  return (
    fieldProblems.find(({ level }) => level === RULE_LEVEL.ERROR) ??
    fieldProblems[0]
  );
};

export const findMemberProblem = (
  problems: readonly TContentProblem[],
  memberPath: TContentPath,
): TMaybeUndefined<TContentProblem> =>
  problems.find(
    ({ path, level }) =>
      level === RULE_LEVEL.ERROR && startsWithContentPath(path, memberPath),
  );
