'use server';

import {
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashRefusal,
  contentTrashSuccess,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { revalidateContent } from './revalidate-content';

export const restoreContentDocumentAction = async (
  tenantId: string,
  documentId: string,
): Promise<TContentTrashResult> => {
  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: false,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.RESTORE_FAILED,
    logContext: { tenantId: tenant.id, documentId },
    write: async () => {
      const restored = await queries.contentDocuments.restoreContentDocument(
        tenant.id,
        documentId,
      );
      if (!restored.ok) {
        return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);
      }

      const { published } = restored.data;
      if (published) {
        await revalidateContent({
          tenantId: tenant.id,
          operation: SANITY_WEBHOOK_OPERATION.CREATE,
          before: null,
          after: published,
        });
      }

      return contentTrashSuccess();
    },
  });
};
