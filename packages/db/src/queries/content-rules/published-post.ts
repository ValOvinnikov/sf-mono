import { POST_PUBLISHED_AT_FIELD } from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export function isPostPublished(post: TContentDocument): boolean {
  const publishedAt = post[POST_PUBLISHED_AT_FIELD];

  return isString(publishedAt) && Date.parse(publishedAt) <= Date.now();
}
