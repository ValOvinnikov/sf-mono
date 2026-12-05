'use server';

import { SETTINGS_FEATURES_LOG } from '@platform/constants/settings-features';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import { requireTenantManager } from '@platform/server/auth/require-tenant-manager';
import { revalidateSiteConfig } from '@platform/server/site-config/revalidate-site-config';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  AUDIT_ACTION,
  AUDIT_TARGET_TYPE,
  type TActionResult,
} from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  type TAiAssistanceMode,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

const aiAssistanceModeSchema = z.enum(AI_ASSISTANCE_MODE);

export type TUpdateAiAssistanceModeResult = TActionResult<
  typeof ACTION_OUTCOME.SERVER_ERROR,
  'aiAssistanceMode'
>;

export const updateAiAssistanceModeAction = async (
  tenantId: string,
  mode: TAiAssistanceMode,
): Promise<TUpdateAiAssistanceModeResult> => {
  const parsed = aiAssistanceModeSchema.safeParse(mode);
  if (!parsed.success) {
    return { outcome: ACTION_OUTCOME.INVALID, fieldErrors: {} };
  }

  const { tenant } = await requireTenantManager(tenantId);
  const aiAssistanceMode = parsed.data;

  try {
    await queries.settingsFeatures.upsertSettingsFeatures(tenant.id, {
      aiAssistanceMode,
    });
    await revalidateSiteConfig(tenant.id);
    await recordAuditEvent({
      logEvent: SETTINGS_FEATURES_LOG.AI_ASSISTANCE_UPDATE_AUDIT_FAILED,
      action: AUDIT_ACTION.SETTINGS_UPDATED,
      targetType: AUDIT_TARGET_TYPE.SETTINGS_FEATURES,
      targetId: tenant.id,
      details: { aiAssistanceMode },
    });
    return toOutcome(ACTION_OUTCOME.SUCCESS);
  } catch (error) {
    logger.error(SETTINGS_FEATURES_LOG.AI_ASSISTANCE_UPDATE_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
