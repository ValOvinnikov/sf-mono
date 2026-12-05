import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import { isContentFieldRequired } from '@platform/utils/content-field-required/content-field-required';
import { CONTENT_RULE } from '@shinefold/config/constants';
import {
  findContentType,
  type TContentProblem,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

// A missing object reports one REQUIRED problem on itself, but its editor shows only the object's own fields, so the problem moves onto the ones that need filling.
export const toRequiredChildProblems = (
  document: TContentDocument,
  problems: readonly TContentProblem[],
): readonly TContentProblem[] => {
  const type = findContentType(document._type);
  if (!type || !('fields' in type)) return problems;

  return problems.flatMap((problem) => {
    if (problem.code !== CONTENT_RULE.REQUIRED) return [problem];

    const at = contentFieldAt(type, problem.path, document);
    const required =
      (at && getGroupFields(at.field)?.fields.filter(isContentFieldRequired)) ??
      [];

    return hasArrayGotItems(required)
      ? required.map(({ name }) => ({
          ...problem,
          path: [...problem.path, name],
        }))
      : [problem];
  });
};
