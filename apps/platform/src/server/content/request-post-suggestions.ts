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
import { callPostWebRoute } from '@platform/server/web-request/call-post-web-route';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TLocaleIsoCode,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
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

export const requestPostSuggestions = (
  tenant: TPlatformTenant,
  request: TPostSuggestionRequest,
): Promise<TSuggestPostFieldsResult> =>
  callPostWebRoute({
    path: AI_SUGGEST_PATH,
    context: { tenantId: tenant.id, postId: request.postId },
    body: { language: request.language, fields: request.fields },
    log: { skipped: AI_SUGGEST_LOG.SKIPPED, failed: AI_SUGGEST_LOG.FAILED },
    readSuccess: async (response) => {
      const parsed = suggestResponseSchema.safeParse(await response.json());
      return parsed.success
        ? { outcome: ACTION_OUTCOME.SUCCESS, ...parsed.data }
        : undefined;
    },
    recheckRefusal: () => suggestRefusalOf(tenant, request),
  });
