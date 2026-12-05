import {
  AI_ASSISTANCE_MODE,
  HTTP_STATUS,
  type TMaybeUndefined,
} from '@shinefold/config';
import { AI_SUGGESTION_LOG } from '@web/constants/ai-suggestion';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import {
  readAssistanceMode,
  readSourceOrRefusal,
} from '@web/server/ai-suggestion/suggest-post-fields/read-suggestion-inputs';
import type { TSuggestionRequest } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import {
  countUnspentAssists,
  type TFieldSuggestions,
  toFieldSuggestions,
} from '@web/server/ai-suggestion/to-field-suggestions/to-field-suggestions';
import {
  isFieldAskable,
  writeFieldSuggestions,
} from '@web/server/ai-suggestion/write-field-suggestions/write-field-suggestions';
import {
  gateSkimWrite,
  releaseSkimGeneration,
  type TSkimRefusal,
} from '@web/server/skim/skim-write-gate/skim-write-gate';
import type { TTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { logger } from '@web/utils/logger/logger';

export type TSuggestPostFieldsResult =
  | ({ isSuggested: true } & TFieldSuggestions)
  | ({ isSuggested: false } & TSkimRefusal);

const refuse = (
  message: string,
  status: TSkimRefusal['status'],
): TSuggestPostFieldsResult => ({ isSuggested: false, message, status });

const writeSuggestions = async (
  { tenantId, postId, fields, language }: TSuggestionRequest,
  source: TSuggestionSource,
  apiKey: string,
): Promise<TMaybeUndefined<TFieldSuggestions>> => {
  const askable = fields.filter((field) => isFieldAskable(field, source));
  try {
    const output = askable.length
      ? await writeFieldSuggestions(askable, language, source, apiKey)
      : {};
    return toFieldSuggestions(fields, source, output);
  } catch (error) {
    logger.warn(AI_SUGGESTION_LOG.GENERATION_FAILED, {
      tenantId,
      postId,
      error,
    });
    return undefined;
  }
};

export const suggestPostFields = async (
  request: TSuggestionRequest,
  apiKey: string,
  writeContext: TTenantWriteContext,
): Promise<TSuggestPostFieldsResult> => {
  const { tenantId, postId, fields } = request;
  const mode = await readAssistanceMode(tenantId, postId);
  if (!mode) {
    return refuse(
      'Failed to read the AI assistance setting.',
      HTTP_STATUS.SERVICE_UNAVAILABLE,
    );
  }
  if (mode === AI_ASSISTANCE_MODE.OFF) {
    logger.info(AI_SUGGESTION_LOG.ASSISTANCE_OFF, { tenantId, postId });
    return refuse('AI assistance is off for this site.', HTTP_STATUS.FORBIDDEN);
  }

  const gate = await gateSkimWrite(postId, writeContext, fields.length);
  if (!gate.isAllowed) return { isSuggested: false, ...gate.refusal };
  const { claim } = gate;

  const source = await readSourceOrRefusal(request);
  if ('status' in source) {
    await releaseSkimGeneration(claim, postId);
    return { isSuggested: false, ...source };
  }

  const written = await writeSuggestions(request, source, apiKey);
  if (!written) {
    await releaseSkimGeneration(claim, postId);
    return refuse(
      'Failed to write the suggestions.',
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
    );
  }

  const unspent = countUnspentAssists(written);
  if (claim && unspent) {
    await releaseSkimGeneration({ ...claim, assists: unspent }, postId);
  }

  return { isSuggested: true, ...written };
};
