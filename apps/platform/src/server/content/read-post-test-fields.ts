import 'server-only';

import {
  newsletterPostTestFieldsSchema,
  type TNewsletterPostTestFields,
} from '@platform/server/newsletter-post-send/newsletter-post-test-schema';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { type Page_post, toNewsletterPostEmail } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
  TWithoutSanitySystemFields,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

type TSavedPost = TContentDocument & TWithoutSanitySystemFields<Page_post>;

const isSavedPost = (document: TContentDocument): document is TSavedPost =>
  document._type === POST_PAGE_TYPE;

const readCoverImageUrl = async (
  { id, siteUrl }: TPlatformTenant,
  { heroImage }: TSavedPost,
): Promise<TMaybeUndefined<string>> => {
  const assetId = heroImage?.asset?._ref;
  const asset =
    assetId && (await queries.contentAssets.getContentAsset(id, assetId));

  return asset ? new URL(asset.url, siteUrl).href : undefined;
};

export const readPostTestFields = async (
  tenant: TPlatformTenant,
  postId: string,
): Promise<TMaybeUndefined<TNewsletterPostTestFields>> => {
  const saved = await queries.contentDocuments.getContentDocument(
    tenant.id,
    postId,
    CONTENT_COPY.DRAFT,
  );
  const post = saved?.document;
  if (!post || !isSavedPost(post)) return undefined;

  const email = toNewsletterPostEmail({
    ...post,
    coverImageUrl: await readCoverImageUrl(tenant, post),
  });
  if (!email) return undefined;

  const { summary, ...fields } = email;
  const parsed = newsletterPostTestFieldsSchema.safeParse({
    ...fields,
    takeaways: summary,
    locale: post.language ?? tenant.locale,
  });

  return parsed.success ? parsed.data : undefined;
};
