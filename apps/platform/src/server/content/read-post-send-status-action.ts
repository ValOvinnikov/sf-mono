'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { readNewsletterPostSendStatus } from '@platform/server/newsletter-post-send/read-newsletter-post-send-status';
import { readPostSendRequest } from '@platform/server/newsletter-post-send/read-post-send-request';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import {
  ACTION_OUTCOME,
  NEWSLETTER_SEND_STATUS_REFUSAL,
  type TNewsletterPostSendStatusResponse,
  type TOutcome,
} from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

export type TPostSendStatusResult =
  | TNewsletterPostSendStatusResponse
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export type TReadPostSendStatus = () => Promise<TPostSendStatusResult>;

export const readPostSendStatusAction = async (
  tenantId: string,
  postId: string,
): Promise<TPostSendStatusResult> => {
  if (!tenantIdSchema.safeParse(tenantId).success) {
    return refusedOutcome(NEWSLETTER_SEND_STATUS_REFUSAL.FORBIDDEN);
  }

  const { tenant } = await requireContentEditor(tenantId);
  try {
    return await readNewsletterPostSendStatus(
      tenant,
      await readPostSendRequest(tenant.id, postId),
    );
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.POST_SEND_STATUS_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
