'use server';

import { CONTENT_TRASH_LOG } from '@platform/constants/content-trash';
import { AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashSuccess,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { deleteTrashedFiles } from './delete-trashed-files';
import { recordContentAuditEvent } from './record-content-audit-event';

export const emptyContentTrashAction = async (
  tenantId: string,
): Promise<TContentTrashResult> => {
  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: true,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.EMPTY_FAILED,
    logContext: { tenantId: tenant.id },
    write: async () => {
      const documentCount = await queries.contentDocuments.emptyContentTrash(
        tenant.id,
      );
      const { count: imageCount, fileUrls } =
        await queries.contentAssets.emptyContentAssetTrash(tenant.id);
      await recordContentAuditEvent(
        tenant.id,
        AUDIT_ACTION.CONTENT_TRASH_EMPTIED,
        { count: documentCount + imageCount },
      );
      await deleteTrashedFiles(tenant.id, fileUrls);
      return contentTrashSuccess();
    },
  });
};
