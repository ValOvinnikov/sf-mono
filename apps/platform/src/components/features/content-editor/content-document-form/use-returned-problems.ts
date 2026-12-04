import { isPublishOnlyProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { startsWithContentPath } from '@platform/utils/content-path/content-path';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useContext, useId, useState } from 'react';

import {
  ReturnedProblemsContext,
  type TReturnedProblems,
} from './returned-problems-context';

const NO_PROBLEMS: readonly TContentProblem[] = [];

const isAtChangedField = ({ path }: TContentProblem, changed: TContentPath) =>
  hasLength(path) &&
  (startsWithContentPath(path, changed) ||
    startsWithContentPath(changed, path));

const useReturnedProblemsStore = (
  document: TContentDocument,
): TReturnedProblems => {
  const [problems, setProblems] = useState(NO_PROBLEMS);
  const alertId = useId();

  return {
    problems,
    alertId,
    show: (returned) => setProblems(returned.filter(isPublishOnlyProblem)),
    clearAt: (changed) =>
      setProblems((current) =>
        current.some((problem) => isAtChangedField(problem, changed))
          ? current.filter((problem) => !isAtChangedField(problem, changed))
          : current,
      ),
    prefixOf: (documentId) =>
      sectionMembers(document).find(({ id }) => id === documentId)?.prefix,
  };
};

const scopedTo = (
  problems: readonly TContentProblem[],
  prefix: TMaybeUndefined<TContentPath>,
): readonly TContentProblem[] =>
  !prefix
    ? NO_PROBLEMS
    : problems
        .filter(
          ({ path }) =>
            path.length > prefix.length && startsWithContentPath(path, prefix),
        )
        .map((problem) => ({
          ...problem,
          path: problem.path.slice(prefix.length),
        }));

export const useReturnedProblems = (document: TContentDocument) => {
  const parent = useContext(ReturnedProblemsContext);
  const own = useReturnedProblemsStore(document);
  const store = parent ?? own;
  const prefix = parent ? parent.prefixOf(document._id) : [];
  const problems = parent ? scopedTo(store.problems, prefix) : store.problems;

  return {
    store,
    problems,
    clearAt: (path: TContentPath) => {
      if (prefix) store.clearAt([...prefix, ...path]);
    },
  };
};
