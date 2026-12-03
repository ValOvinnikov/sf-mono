import 'server-only';

import type { TNewsletterPostSendRequest } from '@platform/server/newsletter-post-send/read-newsletter-post-send';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

export const readPostSendRequest = async (
  tenantId: string,
  postId: string,
): Promise<TNewsletterPostSendRequest> => {
  const published = await queries.contentDocuments.getContentDocument(
    tenantId,
    postId,
    CONTENT_COPY.PUBLISHED,
  );

  return {
    postId,
    isPublished: published?.document._type === POST_PAGE_TYPE,
  };
};
