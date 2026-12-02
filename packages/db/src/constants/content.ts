import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_COPY = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;

export type TContentCopy = TValueOf<typeof CONTENT_COPY>;

export const CONTENT_SOURCE = {
  SANITY: 'SANITY',
  POSTGRES: 'POSTGRES',
} as const;

export type TContentSource = TValueOf<typeof CONTENT_SOURCE>;

export const CONTENT_WRITE_REFUSAL = {
  REVISION_MOVED: 'REVISION_MOVED',
  NO_DRAFT: 'NO_DRAFT',
  IN_TRASH: 'IN_TRASH',
  ID_TAKEN: 'ID_TAKEN',
  NOT_FOUND: 'NOT_FOUND',
} as const;

export type TContentWriteRefusalReason = TValueOf<typeof CONTENT_WRITE_REFUSAL>;

export const CONTENT_ASSET_TRASH_REFUSAL = {
  IN_USE: 'IN_USE',
  NOT_FOUND: 'NOT_FOUND',
} as const;

export type TContentAssetTrashRefusalReason = TValueOf<
  typeof CONTENT_ASSET_TRASH_REFUSAL
>;
