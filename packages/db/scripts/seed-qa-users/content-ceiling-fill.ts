import { CONTENT_CEILING, POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { countPagesAndPosts } from '@shinefold/db/queries/content-documents/count-pages-and-posts';
import { draftDocumentColumns } from '@shinefold/db/queries/content-documents/saved-draft-columns';
import { raiseTenantContentVersion } from '@shinefold/db/queries/tenants/raise-tenant-content-version';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, like } from 'drizzle-orm';
import { chunk, range } from 'remeda';

import type { TQaTenant } from './resolve-qa-tenant';

export const CONTENT_CEILING_FILL_ID_PREFIX = 'qa-ceiling-fill-';
const FILL_PAGE_TYPE = 'page_landing';
// Keeps each insert well under Postgres's 65,535 bind parameters.
const FILL_BATCH_SIZE = 500;

function buildFillDraft(language: string, index: number): TContentDocument {
  const id = `${CONTENT_CEILING_FILL_ID_PREFIX}${crypto.randomUUID()}`;

  return {
    _id: id,
    _type: index % 2 === 0 ? POST_PAGE_TYPE : FILL_PAGE_TYPE,
    language,
    title: `QA ceiling fill ${index + 1}`,
    slug: { _type: 'slug', current: id },
  };
}

export async function fillToContentCeiling({
  tenant,
  owner,
}: TQaTenant): Promise<number> {
  const missing = CONTENT_CEILING - (await countPagesAndPosts(tenant.id));
  if (missing <= 0) return 0;

  const drafts = range(0, missing).map((index) =>
    buildFillDraft(tenant.locale, index),
  );
  for (const batch of chunk(drafts, FILL_BATCH_SIZE)) {
    await getDb()
      .insert(contentDocuments)
      .values(
        batch.map((draft) => ({
          tenantId: tenant.id,
          id: draft._id,
          ...draftDocumentColumns(draft, owner.id),
          draft,
        })),
      );
  }
  await raiseTenantContentVersion(tenant.id);

  return missing;
}

export async function removeContentCeilingFill(
  tenantId: string,
): Promise<number> {
  const removed = await getDb()
    .delete(contentDocuments)
    .where(
      and(
        eq(contentDocuments.tenantId, tenantId),
        like(contentDocuments.id, `${CONTENT_CEILING_FILL_ID_PREFIX}%`),
      ),
    )
    .returning({ id: contentDocuments.id });
  if (hasArrayGotItems(removed)) await raiseTenantContentVersion(tenantId);

  return removed.length;
}
