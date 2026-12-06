import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import { AI_SUGGESTION_LOG } from '@web/constants/ai-suggestion';
import { readPostOrRefusal } from '@web/server/ai-assistance/read-post-or-refusal/read-post-or-refusal';
import { refuseUnlessAssistanceOn } from '@web/server/ai-assistance/refuse-unless-assistance-on/refuse-unless-assistance-on';
import {
  countAssistsToClaim,
  countUnspentAssists,
} from '@web/server/ai-suggestion/count-assists/count-assists';
import {
  readSuggestionSource,
  type TSuggestionSource,
} from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import type { TSuggestionRequest } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import {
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
  { tenantId, postId, assetId, fields, language }: TSuggestionRequest,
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
      assetId,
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
  const modeRefusal = await refuseUnlessAssistanceOn(tenantId, postId);
  if (modeRefusal) return { isSuggested: false, ...modeRefusal };

  const gate = await gateSkimWrite(
    postId,
    writeContext,
    countAssistsToClaim(fields),
  );
  if (!gate.isAllowed) return { isSuggested: false, ...gate.refusal };
  const { claim } = gate;

  const read = await readPostOrRefusal(
    () => readSuggestionSource(request),
    AI_SUGGESTION_LOG.SOURCE_READ_FAILED,
    request,
    postId ? 'post' : 'image',
  );
  if (!read.ok) {
    await releaseSkimGeneration(claim, postId);
    return { isSuggested: false, ...read.error };
  }
  const { data: source } = read;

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
