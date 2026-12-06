import 'server-only';

import {
  AI_SUGGEST_LOG,
  AI_SUGGEST_PATH,
  AI_SUGGEST_REFUSAL,
  type TAiSuggestRefusal,
} from '@platform/constants/ai-assistance';
import { callPostWebRoute } from '@platform/server/web-request/call-post-web-route';
import { countAssistsFor } from '@platform/utils/ai-assist-cost/ai-assist-cost';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import {
  ACTION_OUTCOME,
  type TActionResult,
  type TAiAssistField,
  type TLocaleIsoCode,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { z } from 'zod';

import { aiSuggestionsSchema, type TAiSuggestions } from './ai-suggestions';
import { loadPostSummary } from './load-post-summary';
import { resolveSuggestedTerms } from './resolve-suggested-terms';

const suggestResponseSchema = z.object({ suggestions: aiSuggestionsSchema });

export type TSuggestPostFieldsResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      suggestions: TAiSuggestions;
      terms: TReferenceCandidate[];
    }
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
  fields: TAiAssistField[];
  imageKey?: string;
};

export const suggestRefusalOf = async (
  tenant: TPlatformTenant,
  { postId, fields }: TPostSuggestionRequest,
): Promise<TMaybeUndefined<TAiSuggestRefusal>> => {
  const { isAiOff, allowance } = await loadPostSummary(tenant, postId);
  if (isAiOff) return AI_SUGGEST_REFUSAL.AI_OFF;

  return allowance.left < countAssistsFor(fields)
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
    body: {
      language: request.language,
      fields: request.fields,
      imageKey: request.imageKey,
    },
    log: { skipped: AI_SUGGEST_LOG.SKIPPED, failed: AI_SUGGEST_LOG.FAILED },
    readSuccess: async (response) => {
      const parsed = suggestResponseSchema.safeParse(await response.json());
      if (!parsed.success) return undefined;

      return {
        outcome: ACTION_OUTCOME.SUCCESS,
        ...(await resolveSuggestedTerms(tenant, parsed.data.suggestions)),
      };
    },
    recheckRefusal: () => suggestRefusalOf(tenant, request),
  });
