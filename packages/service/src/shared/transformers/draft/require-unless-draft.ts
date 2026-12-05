import type { TNullable } from '@shinefold/config';
import { isNull, isUndefined } from '@shinefold/utils/primitives';

export type TDraftRead = { isDraft: boolean; documentType: string };

class IncompletePublishedPageError extends Error {
  constructor(documentType: string, field: string) {
    super(`A published ${documentType} has no ${field}`);
  }
}

export function requireUnlessDraft<T>(
  value: TNullable<T>,
  field: string,
  draftFallback: T,
  { isDraft, documentType }: TDraftRead,
): T {
  if (!isNull(value) && !isUndefined(value)) return value;
  if (!isDraft) throw new IncompletePublishedPageError(documentType, field);

  return draftFallback;
}
