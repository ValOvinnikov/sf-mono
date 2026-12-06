import 'server-only';

import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { recordContentPublished } from './record-content-audit-event';

export const publishNewDocument = async (
  tenantId: string,
  userId: string,
  document: TContentDocument,
) => {
  const { _id: id } = document;
  const saved = await queries.contentDocuments.saveContentDocumentDraft(
    tenantId,
    document,
    undefined,
    userId,
  );
  const published =
    saved.ok &&
    (await queries.contentDocuments.publishContentDocument(
      tenantId,
      id,
      saved.data.revision,
      userId,
    ));
  if (!published || !published.ok) return undefined;

  await recordContentPublished(tenantId, {
    rootId: id,
    documents: [published.data],
    redirects: [],
  });

  return published.data;
};
