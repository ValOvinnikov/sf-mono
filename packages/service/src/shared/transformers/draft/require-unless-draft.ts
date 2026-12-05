import type { TNullable } from '@shinefold/config';
import { isString } from '@shinefold/utils/primitives';

class IncompletePublishedPageError extends Error {
  constructor(field: string) {
    super(`A published page has no ${field}`);
  }
}

export function requireUnlessDraft(
  value: TNullable<string>,
  field: string,
  draftFallback: string,
  isDraft: boolean,
): string {
  if (isString(value)) return value;
  if (!isDraft) throw new IncompletePublishedPageError(field);

  return draftFallback;
}
