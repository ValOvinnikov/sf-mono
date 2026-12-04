'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { getSessionEmail } from '@platform/server/auth/get-session-email';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { sendNewsletterPostTest } from '@platform/server/newsletter-post-send/send-newsletter-post-test';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import {
  CAPABILITY,
  NEWSLETTER_TEST_SEND_REFUSAL,
  type TNewsletterTestSendResult,
} from '@shinefold/config';

import { readPostTestFields } from './read-post-test-fields';

export type TSendPostTest = () => Promise<TNewsletterTestSendResult>;

export const sendPostTestAction = async (
  tenantId: string,
  postId: string,
): Promise<TNewsletterTestSendResult> => {
  if (!tenantIdSchema.safeParse(tenantId).success) {
    return refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.FORBIDDEN);
  }

  const { tenant, membership } = await requireContentEditor(tenantId);
  const email = await getSessionEmail();
  const hasNewsletter = tenant.entitlements.capabilities.includes(
    CAPABILITY.NEWSLETTER,
  );
  if (tenant.isArchived || !hasNewsletter || !email) {
    return refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.FORBIDDEN);
  }

  try {
    const fields = await readPostTestFields(tenant, postId);
    if (!fields) {
      return refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.INVALID_FIELDS);
    }
    return await sendNewsletterPostTest(
      { tenant, userId: membership.userId, email },
      fields,
    );
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.POST_TEST_SEND_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.SEND_FAILED);
  }
};
