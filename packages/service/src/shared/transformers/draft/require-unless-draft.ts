import type { TNullable } from '@shinefold/config';
import { isString } from '@shinefold/utils/primitives';

export type TDraftRead = { isDraft: boolean; documentType: string };

class IncompletePublishedPageError extends Error {
  constructor(documentType: string, field: string) {
    super(`A published ${documentType} has no ${field}`);
  }
}

export function requireUnlessDraft(
  value: TNullable<string>,
  field: string,
  draftFallback: string,
  { isDraft, documentType }: TDraftRead,
): string {
  if (isString(value)) return value;
  if (!isDraft) throw new IncompletePublishedPageError(documentType, field);

  return draftFallback;
}
