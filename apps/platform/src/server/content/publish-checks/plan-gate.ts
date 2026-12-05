import { isMemberSegment } from '@platform/utils/content-path/content-path';
import { readContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import { CONTENT_RULE, RULE_LEVEL } from '@shinefold/config/constants';
import {
  readMembers,
  readObject,
  type TContentProblem,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

const isPublishedMember = (
  published: TMaybeUndefined<TContentDocument>,
  { path }: TContentProblem,
  key: string,
): boolean =>
  readMembers(readContentValueAt(published ?? {}, path.slice(0, -1))).some(
    (member) => readObject(member)._key === key,
  );

const gateModule = (
  problem: TContentProblem,
  draft: TContentDocument,
  published: TMaybeUndefined<TContentDocument>,
): TContentProblem => {
  const segment = problem.path.at(-1);
  if (problem.code !== CONTENT_RULE.MODULES_ENTITLED) return problem;
  if (!segment || !isMemberSegment(segment)) return problem;
  if (isPublishedMember(published, problem, segment._key)) return problem;
  const { _type: moduleType } = readObject(
    readContentValueAt(draft, problem.path),
  );

  return {
    ...problem,
    level: RULE_LEVEL.ERROR,
    params: isString(moduleType)
      ? { ...problem.params, moduleType }
      : problem.params,
  };
};

export const gatePlanProblems = (
  problems: readonly TContentProblem[],
  draft: TContentDocument,
  published: TMaybeUndefined<TContentDocument>,
): TContentProblem[] =>
  problems.map((problem) => gateModule(problem, draft, published));
