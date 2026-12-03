'use server';

import { CONTENT_TRASH_LOG } from '@platform/constants/content-trash';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashSuccess,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { deleteTrashedFiles } from './delete-trashed-files';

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
      const [, fileUrls] = await Promise.all([
        queries.contentDocuments.emptyContentTrash(tenant.id),
        queries.contentAssets.emptyContentAssetTrash(tenant.id),
      ]);
      await deleteTrashedFiles(tenant.id, fileUrls);
      return contentTrashSuccess();
    },
  });
};
