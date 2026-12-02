import type { TMaybeNull } from '@shinefold/config/types';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { isNull } from '@shinefold/utils/primitives';
import { sql } from 'drizzle-orm';

// Our Blob store's files have absolute URLs; the starter placeholders are served from the site's own paths, shared by every tenant.
const STORED_FILE_URL_PATTERN = '^https?://';

export const isStoredAssetFile = sql<boolean>`${contentAssets.url} ~* ${STORED_FILE_URL_PATTERN}`;

export const storedAssetFileUrl = sql<
  TMaybeNull<string>
>`case when ${isStoredAssetFile} then ${contentAssets.url} end`;

export function storedFileUrls(
  rows: { fileUrl: TMaybeNull<string> }[],
): string[] {
  return rows.flatMap(({ fileUrl }) => (isNull(fileUrl) ? [] : [fileUrl]));
}
