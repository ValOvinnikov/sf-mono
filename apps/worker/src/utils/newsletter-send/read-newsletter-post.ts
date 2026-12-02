import {
  NEWSLETTER_POST_EMAIL_PROJECTION,
  type Page_post,
  type TNewsletterPostEmail,
  type TRawNewsletterPostEmail,
  toNewsletterPostEmail,
} from '@shinefold/config';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getContentAsset } from '@shinefold/db/queries/content-assets';
import type { TTenantSanityCredentials } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { tenantSiteUrl } from '@worker/utils/owner-email/owner-email-context';
import { createPublishedTenantClient } from '@worker/utils/tenant-content/published-tenant-client';
import {
  readStorePost,
  type TStorePost,
} from '@worker/utils/tenant-content/read-store-post';

type TRawNewsletterPost = TRawNewsletterPostEmail &
  Pick<Page_post, 'publishedAt' | 'sendToSubscribers'>;

export type TNewsletterPost = TNewsletterPostEmail & {
  publishedAt: string;
  isSendToSubscribersOn: boolean;
};

const NEWSLETTER_POST_QUERY = `*[_type == "page_post" && _id == $postId][0]{
  ${NEWSLETTER_POST_EMAIL_PROJECTION}, publishedAt, sendToSubscribers
}`;

function toNewsletterPost(
  raw: TRawNewsletterPost,
): TMaybeUndefined<TNewsletterPost> {
  const email = toNewsletterPostEmail(raw);
  const { publishedAt } = raw;
  if (!email || !publishedAt) return undefined;

  return {
    ...email,
    publishedAt,
    isSendToSubscribersOn: raw.sendToSubscribers === true,
  };
}

export async function readNewsletterPost(
  credentials: TTenantSanityCredentials,
  postId: string,
): Promise<TMaybeUndefined<TNewsletterPost>> {
  const raw = await createPublishedTenantClient(credentials).fetch<
    TMaybeNull<TRawNewsletterPost>
  >(NEWSLETTER_POST_QUERY, { postId });

  return raw ? toNewsletterPost(raw) : undefined;
}

async function readStoreCoverImageUrl(
  tenant: TTenant,
  { heroImage }: TStorePost,
): Promise<TMaybeUndefined<string>> {
  const assetId = heroImage?.asset?._ref;
  const asset = assetId && (await getContentAsset(tenant.id, assetId));
  return asset ? new URL(asset.url, tenantSiteUrl(tenant)).href : undefined;
}

export async function readStoreNewsletterPost(
  tenant: TTenant,
  postId: string,
): Promise<TMaybeUndefined<TNewsletterPost>> {
  const post = await readStorePost(tenant.id, postId);
  if (!post) return undefined;

  const coverImageUrl = await readStoreCoverImageUrl(tenant, post);
  return toNewsletterPost({ ...post, coverImageUrl });
}
