import type { Page_post } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
  TWithoutSanitySystemFields,
} from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { getContentDocument } from '@shinefold/db/queries/content-documents';

export type TStorePost = TWithoutSanitySystemFields<Page_post>;

function isStorePost(
  document: TContentDocument,
): document is TContentDocument & TStorePost {
  return document._type === POST_PAGE_TYPE;
}

export async function readStorePost(
  tenantId: string,
  postId: string,
): Promise<TMaybeUndefined<TStorePost>> {
  const entry = await getContentDocument(
    tenantId,
    postId,
    CONTENT_COPY.PUBLISHED,
  );
  return entry && isStorePost(entry.document) ? entry.document : undefined;
}
