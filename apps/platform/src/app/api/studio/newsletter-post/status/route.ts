import { STUDIO_NEWSLETTER_LOG } from '@platform/constants/studio-newsletter';
import { resolveStudioCaller } from '@platform/server/auth/resolve-studio-caller';
import { readNewsletterPostSendStatus } from '@platform/server/newsletter-post-send/read-newsletter-post-send-status';
import {
  malformedStudioRequestResponse,
  newsletterPostStatusQuerySchema,
  studioForbiddenResponse,
} from '@platform/server/newsletter-post-send/studio-route-request';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { HTTP_STATUS } from '@shinefold/config';
import { NextResponse } from 'next/server';

export async function GET(request: Request): Promise<NextResponse> {
  const parsed = newsletterPostStatusQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success) return malformedStudioRequestResponse();

  const { projectId, ...post } = parsed.data;
  const caller = await resolveStudioCaller(projectId);
  if (!caller) return studioForbiddenResponse();
  const { tenant } = caller;

  try {
    return NextResponse.json(await readNewsletterPostSendStatus(tenant, post));
  } catch (error) {
    logger.error(STUDIO_NEWSLETTER_LOG.STATUS_FAILED, {
      tenantId: tenant.id,
      postId: post.postId,
      ...toLoggableError(error),
    });
    return NextResponse.json(null, {
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
}
