'use server';

import {
  CONTENT_TRASH_ITEM_KIND,
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
  type TContentTrashItemKind,
} from '@platform/constants/content-trash';
import { AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashRefusal,
  contentTrashSuccess,
  isContentTrashItemKind,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { deleteTrashedFiles } from './delete-trashed-files';
import { recordContentAuditEvent } from './record-content-audit-event';
import { recordContentDeletedForever } from './record-content-removed';

const deleteDocumentForever = async (
  tenantId: string,
  documentId: string,
): Promise<TContentTrashResult> => {
  const deleted = await queries.contentDocuments.deleteContentDocumentForever(
    tenantId,
    documentId,
  );
  if (!deleted) return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);

  await recordContentDeletedForever(tenantId, documentId, deleted.type);

  return contentTrashSuccess();
};

const deleteImageForever = async (
  tenantId: string,
  assetId: string,
): Promise<TContentTrashResult> => {
  const deleted = await queries.contentAssets.deleteContentAssetForever(
    tenantId,
    assetId,
  );
  if (!deleted) return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);

  await recordContentAuditEvent(
    tenantId,
    AUDIT_ACTION.CONTENT_DELETED_FOREVER,
    { assetId },
  );
  const { fileUrl } = deleted;
  if (fileUrl) await deleteTrashedFiles(tenantId, [fileUrl]);

  return contentTrashSuccess();
};

const DELETE_FOREVER_BY_KIND = {
  [CONTENT_TRASH_ITEM_KIND.DOCUMENT]: deleteDocumentForever,
  [CONTENT_TRASH_ITEM_KIND.IMAGE]: deleteImageForever,
};

export const deleteContentTrashItemForeverAction = async (
  tenantId: string,
  kind: TContentTrashItemKind,
  itemId: string,
): Promise<TContentTrashResult> => {
  if (!isContentTrashItemKind(kind)) {
    return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);
  }

  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: true,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.DELETE_FOREVER_FAILED,
    logContext: { tenantId: tenant.id, kind, itemId },
    write: () => DELETE_FOREVER_BY_KIND[kind](tenant.id, itemId),
  });
};
