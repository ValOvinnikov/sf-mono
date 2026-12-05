import { readObject, SLUG_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument, TMaybeNull } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export const readDocumentSlug = (
  document: TContentDocument,
): TMaybeNull<string> => {
  const { current } = readObject(document[SLUG_FIELD]);

  return isString(current) ? current : null;
};
