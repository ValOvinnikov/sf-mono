'use server';

import { POST_SUMMARY_LOG } from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { loadPostSummary, type TPostSummaryRead } from './load-post-summary';

export type TReadPostSummary = () => Promise<TMaybeUndefined<TPostSummaryRead>>;

export const readPostSummaryAction = async (
  tenantId: string,
  postId: string,
): Promise<TMaybeUndefined<TPostSummaryRead>> => {
  const parsed = tenantIdSchema.safeParse(tenantId);
  if (!parsed.success) return undefined;

  const { tenant } = await requireContentEditor(parsed.data);

  try {
    return await loadPostSummary(tenant, postId);
  } catch (error) {
    logger.error(POST_SUMMARY_LOG.READ_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return undefined;
  }
};
