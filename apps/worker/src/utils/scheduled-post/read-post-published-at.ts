import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import type { TTenantSanityCredentials } from '@shinefold/db/queries/tenants';
import { createPublishedTenantClient } from '@worker/utils/tenant-content/published-tenant-client';
import { readStorePost } from '@worker/utils/tenant-content/read-store-post';

const POST_PUBLISHED_AT_QUERY = `*[_type == "page_post" && _id == $postId][0].publishedAt`;

export async function readPostPublishedAt(
  credentials: TTenantSanityCredentials,
  postId: string,
): Promise<TMaybeUndefined<string>> {
  const publishedAt = await createPublishedTenantClient(credentials).fetch<
    TMaybeNull<string>
  >(POST_PUBLISHED_AT_QUERY, { postId });
  return publishedAt ?? undefined;
}

export async function readStorePostPublishedAt(
  tenantId: string,
  postId: string,
): Promise<TMaybeUndefined<string>> {
  const post = await readStorePost(tenantId, postId);
  return post?.publishedAt;
}
