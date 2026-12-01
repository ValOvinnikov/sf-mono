import { getPostRelatedModuleDocument } from '@shinefold/service/features/modules/post-related/adaptor/module/loader';
import { getRelatedPosts } from '@shinefold/service/features/modules/post-related/adaptor/posts/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';

import type { TPostRelatedModule } from './types';

export async function getPostRelated(
  id: string,
  postId: string,
  tenant: TTenantContentContext,
): Promise<TPostRelatedModule> {
  const { limit, ...module } = await getPostRelatedModuleDocument(id, tenant);
  const posts = await getRelatedPosts(postId, limit, tenant);

  return { ...module, posts };
}
