import 'server-only';

import {
  AI_SUGGEST_LOG,
  AI_SUGGEST_PATH,
  AI_SUGGEST_REFUSAL,
  type TAiSuggestRefusal,
} from '@platform/constants/ai-assistance';
import {
  AI_TEXT_FIELDS,
  type TAiTextField,
} from '@platform/constants/post-editor';
import { postToWebApp } from '@platform/server/web-request/post-to-web-app';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import {
  ACTION_OUTCOME,
  HTTP_STATUS,
  type TActionResult,
  type TLocaleIsoCode,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { loadPostSummary } from './load-post-summary';

export type TAiTextSuggestions = Partial<Record<TAiTextField, string>>;

export type TSuggestPostFieldsResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; suggestions: TAiTextSuggestions }
  | Exclude<
      TActionResult<
        typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
        never,
        never,
        TAiSuggestRefusal
      >,
      { outcome: typeof ACTION_OUTCOME.SUCCESS }
    >;

export type TPostSuggestionRequest = {
  postId: string;
  language: TLocaleIsoCode;
  fields: TAiTextField[];
};

// The web route stops itself at 80 seconds; the margin covers the round trip.
const SUGGEST_TIMEOUT_MS = 90_000;

const suggestResponseSchema = z.object({
  suggestions: z.partialRecord(z.enum(AI_TEXT_FIELDS), z.string().min(1)),
});

export const suggestRefusalOf = async (
  tenant: TPlatformTenant,
  { postId, fields }: TPostSuggestionRequest,
): Promise<TMaybeUndefined<TAiSuggestRefusal>> => {
  const { isAiOff, allowance } = await loadPostSummary(tenant, postId);
  if (isAiOff) return AI_SUGGEST_REFUSAL.AI_OFF;

  return allowance.left < fields.length
    ? AI_SUGGEST_REFUSAL.ALLOWANCE_USED
    : undefined;
};

export const requestPostSuggestions = async (
  tenant: TPlatformTenant,
  request: TPostSuggestionRequest,
): Promise<TSuggestPostFieldsResult> => {
  const context = { tenantId: tenant.id, postId: request.postId };
  const response = await postToWebApp({
    path: AI_SUGGEST_PATH,
    body: { ...context, language: request.language, fields: request.fields },
    timeoutMs: SUGGEST_TIMEOUT_MS,
  });

  if (!response) {
    logger.error(AI_SUGGEST_LOG.SKIPPED, context);
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
  if (response.status === HTTP_STATUS.OK) {
    const parsed = suggestResponseSchema.safeParse(await response.json());
    if (parsed.success) {
      return { outcome: ACTION_OUTCOME.SUCCESS, ...parsed.data };
    }
  }
  if (response.status === HTTP_STATUS.FORBIDDEN) {
    const refusal = await suggestRefusalOf(tenant, request);
    if (refusal) return refusedOutcome(refusal);
  }

  logger.error(AI_SUGGEST_LOG.FAILED, {
    ...context,
    responseStatus: response.status,
  });
  return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
};
