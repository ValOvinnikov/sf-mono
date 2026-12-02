import type { TContentDocument } from '@shinefold/config';
import type { TStoreRows } from '@shinefold/service/store/context/context';

import { toStoreDocument } from './to-store-document';
import { toStoreImageAsset } from './to-store-image-asset';

export function toStoreDataset(
  { documents, assets }: TStoreRows,
  isDraftRead: boolean,
): TContentDocument[] {
  return [
    ...documents.flatMap((row) => toStoreDocument(row, isDraftRead) ?? []),
    ...assets.map(toStoreImageAsset),
  ];
}
