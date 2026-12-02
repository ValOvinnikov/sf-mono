import type { TContentDocument, TMaybeNull } from '@shinefold/config';
import type { TSanityProjectRef } from '@shinefold/service/sanity/project-cache/project-cache';
import type { TDataCacheOptions } from '@shinefold/service/shared/types/cache/data-cache-options';
import type { TImageFocalPoint } from '@shinefold/service/shared/types/image/image-focal-point';
import type { TTenantReadOptions } from '@shinefold/service/shared/types/tenant/tenant-read-options';

export type TStoreDocumentRow = {
  draft: TMaybeNull<TContentDocument>;
  published: TMaybeNull<TContentDocument>;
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
  width: TMaybeNull<number>;
  height: TMaybeNull<number>;
  focalPoint?: TImageFocalPoint;
  createdAt: Date;
  updatedAt: Date;
};

export type TStoreRows = {
  documents: TStoreDocumentRow[];
  assets: TStoreAssetRow[];
};

export type TStoreCacheQuery = (
  run: () => Promise<unknown>,
  key: string[],
  options: TDataCacheOptions,
) => Promise<unknown>;

export type TStoreDocumentSource = {
  load: (isDraftRead: boolean) => Promise<TStoreRows>;
  cacheQuery: TStoreCacheQuery;
};

export type TTenantStoreContext = TTenantReadOptions & {
  tenantId: string;
  documentSource: TStoreDocumentSource;
};

export function isTenantStoreContext(
  context: TSanityProjectRef | TTenantStoreContext,
): context is TTenantStoreContext {
  return 'documentSource' in context;
}

export function toCacheScope(
  context: TSanityProjectRef | TTenantStoreContext,
): string {
  return isTenantStoreContext(context) ? context.tenantId : context.projectId;
}
