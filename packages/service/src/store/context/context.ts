import type { TMaybeNull } from '@shinefold/config';
import type { TTenantSanityContext } from '@shinefold/service/sanity/client/client';
import type { TTenantReadOptions } from '@shinefold/service/shared/types/tenant/tenant-read-options';

export type TStoreDocument = {
  _id: string;
  _type: string;
  [field: string]: unknown;
};

export type TStoreDocumentRow = {
  published: TMaybeNull<TStoreDocument>;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: TMaybeNull<Date>;
};

export type TStoreAssetRow = {
  id: string;
  url: string;
  mediaType: string;
  sizeBytes: number;
  originalFilename: TMaybeNull<string>;
  blurPlaceholder: TMaybeNull<string>;
  width: number;
  height: number;
  createdAt: Date;
};

export type TStoreRows = {
  documents: TStoreDocumentRow[];
  assets: TStoreAssetRow[];
};

export type TStoreCacheOptions = {
  tags?: string[];
  revalidate?: number | false;
};

export type TStoreCacheQuery = (
  run: () => Promise<unknown>,
  key: string[],
  options: TStoreCacheOptions,
) => Promise<unknown>;

export type TStoreDocumentSource = {
  load: () => Promise<TStoreRows>;
  cacheQuery: TStoreCacheQuery;
};

export type TTenantStoreContext = TTenantReadOptions & {
  tenantId: string;
  documentSource: TStoreDocumentSource;
};

export function isTenantStoreContext(
  context: TTenantSanityContext | TTenantStoreContext,
): context is TTenantStoreContext {
  return 'documentSource' in context;
}
