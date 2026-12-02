import { TRANSLATED_PAGES } from '@shinefold/config/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, inArray, isNull } from 'drizzle-orm';

const PAGE_AND_POST_TYPES = TRANSLATED_PAGES.map(({ type }) => type);

export function livePagesAndPosts() {
  return and(
    isNull(contentDocuments.deletedAt),
    inArray(contentDocuments.type, PAGE_AND_POST_TYPES),
  );
}
