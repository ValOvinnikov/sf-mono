import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';

import { recordContentPublished } from './record-content-audit-event';
import type { TSaveRichTextLinkResult } from './rich-text-link-result';

export const createLinkDocument = async (
  tenantId: string,
  userId: string,
  document: TContentDocument,
): Promise<TSaveRichTextLinkResult> => {
  const { _id: documentId } = document;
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
      documentId,
      saved.data.revision,
      userId,
    ));
  if (!published || !published.ok) {
    logger.error(CONTENT_EDITOR_LOG.RICH_TEXT_LINK_SAVE_FAILED, {
      tenantId,
      documentId,
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
  await recordContentPublished(tenantId, {
    rootId: documentId,
    documents: [published.data],
    redirects: [],
  });

  return { outcome: ACTION_OUTCOME.SUCCESS, linkId: documentId };
};
