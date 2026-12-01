import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, isNotNull, isNull } from 'drizzle-orm';

export function livePagesAndPosts() {
  return and(
    isNull(contentDocuments.deletedAt),
    isNotNull(contentDocuments.language),
  );
}
