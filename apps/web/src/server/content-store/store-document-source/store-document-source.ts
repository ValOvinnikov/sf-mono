import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents/content-document-copy';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import type {
  TStoreAssetRow,
  TStoreDocumentRow,
  TStoreDocumentSource,
  TStoreRows,
} from '@shinefold/service';
import { isNull } from '@shinefold/utils/primitives';
import {
  DOCUMENT_SET_CACHE_MAX_BYTES,
  STORE_QUERY_CACHE_KEY,
} from '@web/constants/content-store';
import { createDocumentSetCache } from '@web/server/content-store/document-set-cache/document-set-cache';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { pick } from 'remeda';

const readDocumentSet = createDocumentSetCache(DOCUMENT_SET_CACHE_MAX_BYTES);

const toStoreDocumentRow = ({
  document,
  revision,
  createdAt,
  updatedAt,
}: TContentDocumentEntry): TStoreDocumentRow => ({
  draft: null,
  published: document,
  revision,
  createdAt,
  updatedAt,
  deletedAt: null,
});

const toStoreAssetRow = ({
  focalX,
  focalY,
  ...row
}: TContentAssetRow): TStoreAssetRow => ({
  ...pick(row, [
    'id',
    'url',
    'mediaType',
    'sizeBytes',
    'originalFilename',
    'blurPlaceholder',
    'width',
    'height',
    'createdAt',
    'updatedAt',
  ]),
  ...(!isNull(focalX) &&
    !isNull(focalY) && { focalPoint: { x: focalX, y: focalY } }),
});

const readStoreRows = async (
  tenantId: string,
  copy: TContentCopy,
): Promise<TStoreRows> => {
  const [documents, assets] = await Promise.all([
    queries.contentDocuments.listContentDocuments(tenantId, copy),
    queries.contentAssets.listContentAssets(tenantId),
  ]);

  return {
    documents: documents.map(toStoreDocumentRow),
    assets: assets.map(toStoreAssetRow),
  };
};

const loadPublishedRows = cache(
  (tenantId: string, contentVersion: number): Promise<TStoreRows> =>
    readDocumentSet(tenantId, contentVersion, () =>
      readStoreRows(tenantId, CONTENT_COPY.PUBLISHED),
    ),
);

const loadDraftRows = cache((tenantId: string): Promise<TStoreRows> =>
  readStoreRows(tenantId, CONTENT_COPY.DRAFT),
);

export const createStoreDocumentSource = (
  tenantId: string,
  contentVersion: number,
): TStoreDocumentSource => ({
  load: (isDraftRead) =>
    isDraftRead
      ? loadDraftRows(tenantId)
      : loadPublishedRows(tenantId, contentVersion),
  cacheQuery: (run, key, options) =>
    unstable_cache(
      run,
      [STORE_QUERY_CACHE_KEY, String(contentVersion), ...key],
      options,
    )(),
});
