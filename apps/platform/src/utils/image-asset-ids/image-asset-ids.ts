import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import { unique } from 'remeda';

export const pickImageAssetIds = (ids: readonly string[]): string[] =>
  unique(ids).filter((id) => id.startsWith(CONTENT_ASSET_ID_PREFIX));
