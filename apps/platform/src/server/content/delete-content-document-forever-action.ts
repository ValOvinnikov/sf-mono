'use server';

import {
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashRefusal,
  contentTrashSuccess,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';

export const deleteContentDocumentForeverAction = async (
  tenantId: string,
  documentId: string,
): Promise<TContentTrashResult> => {
  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: true,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.DELETE_FOREVER_FAILED,
    logContext: { tenantId: tenant.id, documentId },
    write: async () =>
      (await queries.contentDocuments.deleteContentDocumentForever(
        tenant.id,
        documentId,
      ))
        ? contentTrashSuccess()
        : contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND),
  });
};
