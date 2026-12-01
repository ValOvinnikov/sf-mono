import type { TContentDocument, TMaybeUndefined } from '@shinefold/config';
import type { TStoreDocumentRow } from '@shinefold/service/store/context/context';
import { isNull } from '@shinefold/utils/primitives';

export function toStoreDocument({
  published,
  revision,
  createdAt,
  updatedAt,
  deletedAt,
}: TStoreDocumentRow): TMaybeUndefined<TContentDocument> {
  if (isNull(published) || !isNull(deletedAt)) return undefined;

  return {
    ...published,
    _createdAt: createdAt.toISOString(),
    _updatedAt: updatedAt.toISOString(),
    _rev: String(revision),
  };
}
