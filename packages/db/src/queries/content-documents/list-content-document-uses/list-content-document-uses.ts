import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { type TContentCopy } from '@shinefold/db/constants';
import {
  liveUsesOf,
  referringDocumentJoin,
} from '@shinefold/db/queries/content-documents/content-document-referrers';
import {
  contentDocumentRowColumns,
  type TContentDocumentListRow,
  titleByType,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { asc, type SQL } from 'drizzle-orm';
import { fromKeys, groupByProp, omit, unique } from 'remeda';

export type TContentDocumentTemplatePage = TContentDocumentListRow & {
  templateId: string;
};

export type TContentDocumentUses = {
  referrers: TContentDocumentListRow[];
  templatePages: TContentDocumentTemplatePage[];
};

type TReferrerRow = TContentDocumentListRow & { toId: string };

async function listReferrerRows(
  tenantId: string,
  toIds: string[],
  copy: TContentCopy,
  title: SQL,
): Promise<TReferrerRow[]> {
  if (!hasArrayGotItems(toIds)) {
    return [];
  }

  const rows = await getDb()
    .selectDistinct({
      toId: contentReferences.toId,
      ...contentDocumentRowColumns(tenantId, title),
    })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(liveUsesOf(tenantId, toIds, copy))
    .orderBy(asc(contentReferences.toId), asc(contentDocuments.id));

  return rows.map(toContentDocumentListRow);
}

function withoutTarget(row: TReferrerRow): TContentDocumentListRow {
  return omit(row, ['toId']);
}

export async function listContentDocumentUses(
  tenantId: string,
  ids: string[],
  copy: TContentCopy,
  titlePathByType: Record<string, string>,
): Promise<Record<string, TContentDocumentUses>> {
  const title = titleByType(titlePathByType);
  const referrerRows = await listReferrerRows(tenantId, ids, copy, title);
  const templateIds = unique(
    referrerRows
      .filter(({ type }) => type.startsWith(TEMPLATE_TYPE_PREFIX))
      .map(({ id }) => id),
  );
  const referrersById = groupByProp(referrerRows, 'toId');
  const pagesByTemplateId = groupByProp(
    await listReferrerRows(tenantId, templateIds, copy, title),
    'toId',
  );

  return fromKeys(ids, (id) => {
    const referrers = (referrersById[id] ?? []).map(withoutTarget);

    return {
      referrers,
      templatePages: referrers.flatMap(({ id: templateId }) =>
        (pagesByTemplateId[templateId] ?? [])
          .filter((page) => page.id !== id)
          .map((page) => ({ ...withoutTarget(page), templateId })),
      ),
    };
  });
}
