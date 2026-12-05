import {
  HTTP_STATUS,
  type TAiAssistanceMode,
  type TMaybeUndefined,
} from '@shinefold/config';
import { queries } from '@shinefold/db';
import { AI_SUGGESTION_LOG } from '@web/constants/ai-suggestion';
import {
  readSuggestionSource,
  type TSuggestionSource,
} from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import type { TSuggestionRequest } from '@web/server/ai-suggestion/suggestion-request/suggestion-request';
import type { TSkimRefusal } from '@web/server/skim/skim-write-gate/skim-write-gate';
import { logger } from '@web/utils/logger/logger';

export const readAssistanceMode = async (
  tenantId: string,
  postId: string,
): Promise<TMaybeUndefined<TAiAssistanceMode>> => {
  try {
    return await queries.settingsFeatures.getAiAssistanceMode(tenantId);
  } catch (error) {
    logger.error(AI_SUGGESTION_LOG.MODE_LOOKUP_FAILED, {
      tenantId,
      postId,
      error,
    });
    return undefined;
  }
};

export const readSourceOrRefusal = async (
  request: TSuggestionRequest,
): Promise<TSuggestionSource | TSkimRefusal> => {
  const { tenantId, postId } = request;
  try {
    const source = await readSuggestionSource(request);
    if (source) return source;
    logger.warn(AI_SUGGESTION_LOG.POST_NOT_FOUND, { tenantId, postId });
    return {
      message: 'The post was not found.',
      status: HTTP_STATUS.NOT_FOUND,
    };
  } catch (error) {
    logger.error(AI_SUGGESTION_LOG.SOURCE_READ_FAILED, {
      tenantId,
      postId,
      error,
    });
    return {
      message: 'Failed to read the post.',
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    };
  }
};
