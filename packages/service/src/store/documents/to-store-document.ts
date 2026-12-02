import type { TContentDocument, TMaybeUndefined } from '@shinefold/config';
import type { TStoreDocumentRow } from '@shinefold/service/store/context/context';
import { isNull } from '@shinefold/utils/primitives';

export function toStoreDocument(
  {
    draft,
    published,
    revision,
    createdAt,
    updatedAt,
    deletedAt,
  }: TStoreDocumentRow,
  isDraftRead: boolean,
): TMaybeUndefined<TContentDocument> {
  const copy = isDraftRead ? (draft ?? published) : published;
  if (isNull(copy) || !isNull(deletedAt)) return undefined;

  return {
    ...copy,
    _createdAt: createdAt.toISOString(),
    _updatedAt: updatedAt.toISOString(),
    _rev: String(revision),
  };
}
