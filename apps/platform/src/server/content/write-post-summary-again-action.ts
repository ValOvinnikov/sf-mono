'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import {
  POST_PUBLICATION,
  POST_SUMMARY_REFUSAL,
  POST_SUMMARY_REGENERATE_PATH,
  type TPostSummaryRefusal,
} from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { postToWebApp } from '@platform/server/web-request/post-to-web-app';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import {
  ACTION_OUTCOME,
  HTTP_STATUS,
  type TActionResult,
} from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { loadPostSummary, type TPostSummaryRead } from './load-post-summary';

export type TWritePostSummaryAgainResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  never,
  never,
  TPostSummaryRefusal
>;

export type TWritePostSummaryAgain =
  () => Promise<TWritePostSummaryAgainResult>;

// The web route stops itself at 80 seconds; the margin covers the round trip.
const REGENERATE_TIMEOUT_MS = 90_000;

const writeAgainInputSchema = z.object({
  tenantId: tenantIdSchema,
  postId: z.string().min(1),
});

const refusalOf = ({
  publication,
  allowance,
  isAiOff,
}: TPostSummaryRead): TMaybeUndefined<TPostSummaryRefusal> => {
  if (isAiOff) return POST_SUMMARY_REFUSAL.AI_OFF;
  if (publication !== POST_PUBLICATION.LIVE) {
    return POST_SUMMARY_REFUSAL.NOT_LIVE;
  }

  return allowance.left > 0 ? undefined : POST_SUMMARY_REFUSAL.ALLOWANCE_USED;
};

const requestNewSummary = async (
  tenant: TPlatformTenant,
  postId: string,
): Promise<TWritePostSummaryAgainResult> => {
  const context = { tenantId: tenant.id, postId };
  const response = await postToWebApp({
    path: POST_SUMMARY_REGENERATE_PATH,
    body: context,
    timeoutMs: REGENERATE_TIMEOUT_MS,
  });

  if (!response) {
    logger.error(CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_SKIPPED, context);
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
  if (response.status === HTTP_STATUS.OK) {
    return toOutcome(ACTION_OUTCOME.SUCCESS);
  }
  if (response.status === HTTP_STATUS.FORBIDDEN) {
    const refusal = refusalOf(await loadPostSummary(tenant, postId));
    if (refusal) return refusedOutcome(refusal);
  }

  logger.error(CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_FAILED, {
    ...context,
    responseStatus: response.status,
  });
  return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
};

export const writePostSummaryAgainAction = async (
  tenantId: string,
  postId: string,
): Promise<TWritePostSummaryAgainResult> => {
  const parsed = writeAgainInputSchema.safeParse({ tenantId, postId });
  if (!parsed.success) return refusedOutcome(POST_SUMMARY_REFUSAL.NOT_FOUND);

  const { tenant, viewer } = await requireContentEditor(parsed.data.tenantId);
  if (tenant.isArchived) return refusedOutcome(POST_SUMMARY_REFUSAL.ARCHIVED);
  if (!canTakeContentAction(viewer, POST_PAGE_TYPE, CONTENT_ACTION.EDIT)) {
    return refusedOutcome(POST_SUMMARY_REFUSAL.OWNER_ONLY);
  }

  try {
    const refusal = refusalOf(await loadPostSummary(tenant, postId));
    if (refusal) return refusedOutcome(refusal);

    return await requestNewSummary(tenant, postId);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.POST_SUMMARY_WRITE_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
