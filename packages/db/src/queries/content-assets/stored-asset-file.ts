import type { TMaybeNull } from '@shinefold/config/types';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { isNull } from '@shinefold/utils/primitives';
import { sql } from 'drizzle-orm';

// Our Blob store's files have absolute URLs; the starter placeholders are served from the site's own paths, shared by every tenant.
const STORED_FILE_URL_PATTERN = '^https?://';
const STORED_FILE_URL = new RegExp(STORED_FILE_URL_PATTERN, 'i');

export function isStoredAssetFileUrl(url: string): boolean {
  return STORED_FILE_URL.test(url);
}

export const isStoredAssetFile = sql<boolean>`${contentAssets.url} ~* ${STORED_FILE_URL_PATTERN}`;

export const storedAssetFileUrl = sql<
  TMaybeNull<string>
>`case when ${isStoredAssetFile} then ${contentAssets.url} end`;

export function storedFileUrls(
  rows: { fileUrl: TMaybeNull<string> }[],
): string[] {
  return rows.flatMap(({ fileUrl }) => (isNull(fileUrl) ? [] : [fileUrl]));
}
