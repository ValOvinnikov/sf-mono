import { getDb } from '@shinefold/db/client';
import { type TContentCopy } from '@shinefold/db/constants';
import {
  liveUsesOf,
  referringDocumentJoin,
} from '@shinefold/db/queries/content-documents/content-document-referrers';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { countDistinct } from 'drizzle-orm';
import { fromKeys, indexBy } from 'remeda';

export async function countTemplatePages(
  tenantId: string,
  templateIds: string[],
  copy: TContentCopy,
): Promise<Record<string, number>> {
  if (!hasArrayGotItems(templateIds)) {
    return {};
  }

  const rows = await getDb()
    .select({
      templateId: contentReferences.toId,
      pageCount: countDistinct(contentReferences.fromId),
    })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(liveUsesOf(tenantId, templateIds, copy))
    .groupBy(contentReferences.toId);
  const countByTemplateId = indexBy(rows, ({ templateId }) => templateId);

  return fromKeys(
    templateIds,
    (templateId) => countByTemplateId[templateId]?.pageCount ?? 0,
  );
}
