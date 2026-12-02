import type { TMaybeUndefined } from '@shinefold/config/types';
import { listUnrecordedContentAssetUrls } from '@shinefold/db/queries/content-assets';
import { list } from '@vercel/blob';
import {
  CONTENT_MEDIA_BLOB_PREFIX,
  CONTENT_MEDIA_PATHNAME_PATTERN,
} from '@worker/constants/content-trash';

export async function listUnrecordedUploads(
  uploadedBefore: Date,
  token: string,
): Promise<string[]> {
  const unrecorded: string[] = [];
  let cursor: TMaybeUndefined<string>;
  do {
    const page = await list({
      prefix: CONTENT_MEDIA_BLOB_PREFIX,
      cursor,
      token,
    });
    const settledUploads = page.blobs
      .filter(
        ({ pathname, uploadedAt }) =>
          CONTENT_MEDIA_PATHNAME_PATTERN.test(pathname) &&
          uploadedAt < uploadedBefore,
      )
      .map(({ url }) => url);
    unrecorded.push(...(await listUnrecordedContentAssetUrls(settledUploads)));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return unrecorded;
}
