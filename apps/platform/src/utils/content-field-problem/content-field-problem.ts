import {
  CONTENT_FIELD_KIND,
  type TContentFieldKind,
} from '@platform/constants/content-editor';
import {
  isMemberSegment,
  startsWithContentPath,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import { contentProblemLanguage } from '@platform/utils/content-problem-language/content-problem-language';
import {
  CONTENT_RULE,
  isContentLookupRule,
  RULE_LEVEL,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentProblem,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString, isUndefined } from '@shinefold/utils/primitives';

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

const isWarningOnMemberOf = (
  { level, path }: TContentProblem,
  fieldPath: TContentPath,
): boolean => {
  const member = path[fieldPath.length];

  return (
    level === RULE_LEVEL.WARNING &&
    path.length === fieldPath.length + 1 &&
    !isUndefined(member) &&
    isMemberSegment(member) &&
    startsWithContentPath(path, fieldPath)
  );
};

const withoutMemberWarnings = (
  problems: readonly TContentProblem[],
  fieldPath: TContentPath,
): readonly TContentProblem[] =>
  problems.filter((problem) => !isWarningOnMemberOf(problem, fieldPath));

type TFieldProblemScope = {
  path: TContentPath;
  kind: TContentFieldKind;
  language: TMaybeUndefined<TLocaleIsoCode>;
  document: TContentValue;
  defaultLanguage: TLocaleIsoCode;
};

export const fieldProblems = (
  problems: readonly TContentProblem[],
  { path, kind, language, document, defaultLanguage }: TFieldProblemScope,
): readonly TContentProblem[] => {
  const shown =
    kind === CONTENT_FIELD_KIND.RICH_TEXT
      ? withoutMemberWarnings(problems, path)
      : problems;

  return language
    ? shown.filter(
        (problem) =>
          (contentProblemLanguage(document, problem, defaultLanguage) ??
            language) === language,
      )
    : shown;
};
