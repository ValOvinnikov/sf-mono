import {
  AI_ASSISTANCE_MODE,
  HTTP_STATUS,
  type TMaybeUndefined,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import { AI_ASSISTANCE_LOG } from '@web/constants/ai-assistance';
import type { TSkimRefusal } from '@web/server/skim/skim-write-gate/skim-write-gate';
import { logger } from '@web/utils/logger/logger';

export type TAssistanceRefusal = TSkimRefusal & { isAssistanceOff: boolean };

export const refuseUnlessAssistanceOn = async (
  tenantId: string,
  postId: TMaybeUndefined<string>,
): Promise<TMaybeUndefined<TAssistanceRefusal>> => {
  try {
    const mode = await queries.settingsFeatures.getAiAssistanceMode(tenantId);
    if (mode !== AI_ASSISTANCE_MODE.OFF) return undefined;
    return {
      message: 'AI assistance is off for this site.',
      status: HTTP_STATUS.FORBIDDEN,
      isAssistanceOff: true,
    };
  } catch (error) {
    logger.error(AI_ASSISTANCE_LOG.MODE_LOOKUP_FAILED, {
      tenantId,
      postId,
      error,
    });
    return {
      message: 'Failed to read the AI assistance setting.',
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
      isAssistanceOff: false,
    };
  }
};
