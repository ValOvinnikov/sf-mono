import type { TContentDocument } from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';

type TArrayItem = { field: string; key: string; targetIds: string[] };

export type TDocumentReference = {
  targetId: string;
  arrayItem?: TArrayItem;
};

function listArrayReferences(
  field: string,
  items: unknown[],
): TDocumentReference[] {
  return items.flatMap((item) => {
    const targetIds = collectReferenceIds(item);
    if (!isPlainObject(item) || !isString(item._key)) {
      return targetIds.map((targetId) => ({ targetId }));
    }

    const arrayItem = { field, key: item._key, targetIds };

    return targetIds.map((targetId) => ({ targetId, arrayItem }));
  });
}

export function listDocumentReferences(
  document: TContentDocument,
): TDocumentReference[] {
  return Object.entries(document).flatMap(([field, value]) =>
    Array.isArray(value)
      ? listArrayReferences(field, value)
      : collectReferenceIds(value).map((targetId) => ({ targetId })),
  );
}
