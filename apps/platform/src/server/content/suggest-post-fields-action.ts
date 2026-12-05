'use server';

import {
  AI_SUGGEST_LOG,
  AI_SUGGEST_REFUSAL,
} from '@platform/constants/ai-assistance';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import {
  AI_SUGGEST_FIELDS,
  type TAiSuggestField,
} from '@platform/constants/post-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import {
  requestPostSuggestions,
  suggestRefusalOf,
  type TSuggestPostFieldsResult,
} from './request-post-suggestions';

export type TSuggestPostFields = (
  language: string,
  fields: readonly TAiSuggestField[],
) => Promise<TSuggestPostFieldsResult>;

const suggestInputSchema = z.object({
  tenantId: tenantIdSchema,
  postId: z.string().min(1),
  language: z.enum(LOCALE_ISO_CODES),
  fields: z.array(z.enum(AI_SUGGEST_FIELDS)).min(1),
});

export const suggestPostFieldsAction = async (
  tenantId: string,
  postId: string,
  language: string,
  fields: readonly TAiSuggestField[],
): Promise<TSuggestPostFieldsResult> => {
  const parsed = suggestInputSchema.safeParse({
    tenantId,
    postId,
    language,
    fields,
  });
  if (!parsed.success) return refusedOutcome(AI_SUGGEST_REFUSAL.NOT_FOUND);

  const { tenantId: id, ...request } = parsed.data;
  const { tenant, viewer } = await requireContentEditor(id);
  if (tenant.isArchived) return refusedOutcome(AI_SUGGEST_REFUSAL.ARCHIVED);
  if (!canTakeContentAction(viewer, POST_PAGE_TYPE, CONTENT_ACTION.EDIT)) {
    return refusedOutcome(AI_SUGGEST_REFUSAL.OWNER_ONLY);
  }

  try {
    const refusal = await suggestRefusalOf(tenant, request);
    if (refusal) return refusedOutcome(refusal);

    return await requestPostSuggestions(tenant, request);
  } catch (error) {
    logger.error(AI_SUGGEST_LOG.FAILED, {
      tenantId: tenant.id,
      postId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
