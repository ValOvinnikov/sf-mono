import type {
  TStoreDocument,
  TStoreRows,
} from '@shinefold/service/store/context/context';

import { toStoreDocument } from './to-store-document';
import { toStoreImageAsset } from './to-store-image-asset';

export function toStoreDataset({
  documents,
  assets,
}: TStoreRows): TStoreDocument[] {
  return [
    ...documents.flatMap((row) => toStoreDocument(row) ?? []),
    ...assets.map(toStoreImageAsset),
  ];
}
