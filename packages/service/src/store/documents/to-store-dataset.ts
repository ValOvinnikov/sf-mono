import type { TContentDocument } from '@shinefold/config';
import type { TStoreRows } from '@shinefold/service/store/context/context';

import { toStoreDocument } from './to-store-document';
import { toStoreImageAsset } from './to-store-image-asset';

export function toStoreDataset({
  documents,
  assets,
}: TStoreRows): TContentDocument[] {
  return [
    ...documents.flatMap((row) => toStoreDocument(row) ?? []),
    ...assets.map(toStoreImageAsset),
  ];
}
