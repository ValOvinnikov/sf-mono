import { RULE_LEVEL } from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

const toFieldNames = (path: TContentPath): readonly string[] => {
  const firstMember = path.findIndex((segment) => !isString(segment));

  return (firstMember === -1 ? path : path.slice(0, firstMember)).filter(
    isString,
  );
};

const isAtField = (
  problemPath: TContentPath,
  fieldPath: readonly string[],
  isGroup: boolean,
): boolean => {
  const names = toFieldNames(problemPath);
  const isUnderField = fieldPath.every((name, index) => names[index] === name);

  return isGroup
    ? names.length === fieldPath.length && isUnderField
    : isUnderField;
};

export const findContentFieldProblem = (
  problems: readonly TContentProblem[],
  fieldPath: readonly string[],
  isGroup: boolean,
): TMaybeUndefined<TContentProblem> => {
  const fieldProblems = problems.filter(({ path }) =>
    isAtField(path, fieldPath, isGroup),
  );

  return (
    fieldProblems.find(({ level }) => level === RULE_LEVEL.ERROR) ??
    fieldProblems[0]
  );
};
