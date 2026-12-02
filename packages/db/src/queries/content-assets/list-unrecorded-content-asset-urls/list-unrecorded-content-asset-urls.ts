import { getDb } from '@shinefold/db/client';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { inArray } from 'drizzle-orm';

export async function listUnrecordedContentAssetUrls(
  urls: string[],
): Promise<string[]> {
  if (!hasArrayGotItems(urls)) return [];

  const recorded = await getDb()
    .selectDistinct({ url: contentAssets.url })
    .from(contentAssets)
    .where(inArray(contentAssets.url, urls));
  const recordedUrls = new Set(recorded.map(({ url }) => url));

  return [...new Set(urls)].filter((url) => !recordedUrls.has(url));
}
