'use server';

import {
  MEDIA_LOG,
  MEDIA_TRASH_REFUSAL,
  type TMediaTrashRefusal,
} from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { recordContentAuditEvent } from '@platform/server/content/record-content-audit-event';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TRefusalResult } from '@platform/utils/refused-action/refused-action';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME, AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';

import { mediaAssetIdSchema } from './media-asset-id-schema';

export const moveAssetToTrashAction = async (
  tenantId: string,
  assetId: string,
): Promise<TRefusalResult<TMediaTrashRefusal>> => {
  const parsedTenantId = tenantIdSchema.safeParse(tenantId);
  const parsedAssetId = mediaAssetIdSchema.safeParse(assetId);
  if (!parsedTenantId.success || !parsedAssetId.success) {
    return refusedOutcome(MEDIA_TRASH_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership } = await requireContentEditor(
    parsedTenantId.data,
  );
  if (tenant.isArchived) return refusedOutcome(MEDIA_TRASH_REFUSAL.ARCHIVED);

  try {
    const moved = await queries.contentAssets.moveContentAssetToTrash(
      tenant.id,
      parsedAssetId.data,
      membership.userId,
    );
    if (moved.ok) {
      await recordContentAuditEvent(tenant.id, AUDIT_ACTION.CONTENT_TRASHED, {
        assetId: parsedAssetId.data,
      });
      return toOutcome(ACTION_OUTCOME.SUCCESS);
    }

    return moved.error.reason === MEDIA_TRASH_REFUSAL.IN_USE
      ? refusedOutcome(MEDIA_TRASH_REFUSAL.IN_USE, {
          count: moved.error.useCount,
        })
      : refusedOutcome(MEDIA_TRASH_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(MEDIA_LOG.TRASH_FAILED, {
      tenantId: tenant.id,
      assetId: parsedAssetId.data,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
