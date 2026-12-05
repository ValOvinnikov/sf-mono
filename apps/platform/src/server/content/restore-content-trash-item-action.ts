'use server';

import {
  CONTENT_TRASH_ITEM_KIND,
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
  type TContentTrashItemKind,
} from '@platform/constants/content-trash';
import { AUDIT_ACTION } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import {
  admitContentTrashAction,
  contentTrashRefusal,
  contentTrashSuccess,
  isContentTrashItemKind,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { recordContentAuditEvent } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';

const restoreDocument = async (
  tenantId: string,
  documentId: string,
): Promise<TContentTrashResult> => {
  const restored = await queries.contentDocuments.restoreContentDocument(
    tenantId,
    documentId,
  );
  if (!restored.ok) return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);

  const { type, published } = restored.data;
  if (published) {
    await revalidateContent({
      tenantId,
      operation: SANITY_WEBHOOK_OPERATION.CREATE,
      before: null,
      after: published,
    });
  }
  await recordContentAuditEvent(tenantId, AUDIT_ACTION.CONTENT_RESTORED, {
    documentId,
    documentType: type,
  });

  return contentTrashSuccess();
};

const restoreImage = async (
  tenantId: string,
  assetId: string,
): Promise<TContentTrashResult> => {
  const restored = await queries.contentAssets.restoreContentAsset(
    tenantId,
    assetId,
  );
  if (!restored) return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);

  await recordContentAuditEvent(tenantId, AUDIT_ACTION.CONTENT_RESTORED, {
    assetId,
  });

  return contentTrashSuccess();
};

const RESTORE_BY_KIND = {
  [CONTENT_TRASH_ITEM_KIND.DOCUMENT]: restoreDocument,
  [CONTENT_TRASH_ITEM_KIND.IMAGE]: restoreImage,
};

export const restoreContentTrashItemAction = async (
  tenantId: string,
  kind: TContentTrashItemKind,
  itemId: string,
): Promise<TContentTrashResult> => {
  if (!isContentTrashItemKind(kind)) {
    return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);
  }

  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: false,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.RESTORE_FAILED,
    logContext: { tenantId: tenant.id, kind, itemId },
    write: () => RESTORE_BY_KIND[kind](tenant.id, itemId),
  });
};
