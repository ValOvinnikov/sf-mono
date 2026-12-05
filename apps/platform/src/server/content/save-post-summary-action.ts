'use server';

import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { POST_SUMMARY_LOG } from '@platform/constants/post-summary';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { toRuleMessageValues } from '@platform/utils/content-model-copy/content-model-copy';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { invalidOutcome } from '@platform/utils/invalid-outcome/invalid-outcome';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { findPostSummaryProblem } from '@platform/utils/post-summary-problem/post-summary-problem';
import { postSummarySchema } from '@platform/utils/post-summary-schema/post-summary-schema';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { POST_TAKEAWAYS_SUMMARY_FIELD } from '@shinefold/config/content-model';
import { hasBlockText } from '@shinefold/utils/portable-text';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import type {
  TSavePostSummaryInput,
  TSavePostSummaryResult,
} from './save-post-summary-result';
import { writePostSummaryDraft } from './write-post-summary-draft';

const savePostSummaryInputSchema = z.object({
  tenantId: tenantIdSchema,
  postId: z.string().min(1),
  revision: z.number().int().nonnegative(),
  summary: postSummarySchema.refine(hasBlockText),
});

export const savePostSummaryAction = async (
  tenantId: string,
  postId: string,
  input: TSavePostSummaryInput,
): Promise<TSavePostSummaryResult> => {
  const parsed = savePostSummaryInputSchema.safeParse({
    ...input,
    tenantId,
    postId,
  });
  if (!parsed.success) return invalidOutcome();

  const { tenant, viewer, membership } = await requireContentEditor(
    parsed.data.tenantId,
  );
  if (tenant.isArchived) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.ARCHIVED);
  }
  if (!canTakeContentAction(viewer, POST_PAGE_TYPE, CONTENT_ACTION.EDIT)) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.OWNER_ONLY);
  }

  const { summary, revision } = parsed.data;

  try {
    const problem = findPostSummaryProblem(
      summary,
      await buildContentModelContext(tenant),
    );
    if (problem) {
      return {
        outcome: ACTION_OUTCOME.INVALID,
        fieldErrors: {
          [POST_TAKEAWAYS_SUMMARY_FIELD]: {
            reason: problem.code,
            values: toRuleMessageValues(problem.params),
          },
        },
      };
    }

    return await writePostSummaryDraft({
      tenantId: tenant.id,
      postId,
      userId: membership.userId,
      summary,
      revision,
    });
  } catch (error) {
    logger.error(POST_SUMMARY_LOG.SAVE_FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
