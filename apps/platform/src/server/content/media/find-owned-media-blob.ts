import 'server-only';

import { isMediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { BlobNotFoundError, head, type HeadBlobResult } from '@vercel/blob';

const BLOB_HOST_SUFFIX = '.blob.vercel-storage.com';

const isBlobStoreUrl = (url: string): boolean =>
  URL.canParse(url) && new URL(url).hostname.endsWith(BLOB_HOST_SUFFIX);

// `head` with our token answers only for our own store, so a file in another store reads as not found.
export const findOwnedMediaBlob = async (
  tenantId: string,
  url: string,
  token: string,
): Promise<TMaybeUndefined<HeadBlobResult>> => {
  if (!isBlobStoreUrl(url)) return undefined;

  try {
    const blob = await head(url, { token });
    return isMediaBlobPathname(tenantId, blob.pathname) ? blob : undefined;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return undefined;
    throw error;
  }
};
