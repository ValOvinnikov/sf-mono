'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { readPostSendRequest } from '@platform/server/newsletter-post-send/read-post-send-request';
import { startNewsletterPostSendNow } from '@platform/server/newsletter-post-send/start-newsletter-post-send-now';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import {
  NEWSLETTER_SEND_NOW_REFUSAL,
  type TNewsletterSendNowResult,
} from '@shinefold/config';

export type TSendPostNow = () => Promise<TNewsletterSendNowResult>;

export const sendPostNowAction = async (
  tenantId: string,
  postId: string,
): Promise<TNewsletterSendNowResult> => {
  if (!tenantIdSchema.safeParse(tenantId).success) {
    return refusedOutcome(NEWSLETTER_SEND_NOW_REFUSAL.FORBIDDEN);
  }

  const { tenant } = await requireContentEditor(tenantId);
  if (tenant.isArchived) {
    return refusedOutcome(NEWSLETTER_SEND_NOW_REFUSAL.FORBIDDEN);
  }

  try {
    return await startNewsletterPostSendNow(
      tenant,
      await readPostSendRequest(tenant.id, postId),
    );
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.POST_SEND_NOW_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return refusedOutcome(NEWSLETTER_SEND_NOW_REFUSAL.SEND_FAILED);
  }
};
