import { HTTP_STATUS, type THttpStatus } from '@shinefold/config';
import {
  getPlatformSanityWriteContext,
  service,
  type TTenantContentContext,
} from '@shinefold/service';
import {
  GENERATE_SKIM_LOG,
  SKIM_GENERATION_MODEL,
} from '@web/constants/generate-skim';
import {
  refuseUnlessAssistanceOn,
  type TAssistanceRefusal,
} from '@web/server/ai-assistance/refuse-unless-assistance-on/refuse-unless-assistance-on';
import { draftSummary } from '@web/server/skim/draft-summary/draft-summary';
import { saveSummaryDraft } from '@web/server/skim/save-summary-draft/save-summary-draft';
import {
  gateSkimWrite,
  releaseSkimGeneration,
} from '@web/server/skim/skim-write-gate/skim-write-gate';
import type { TTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import { logger } from '@web/utils/logger/logger';

export type TGeneratePostSkimInput = {
  postId: string;
  apiKey: string;
  readTenant: TTenantContentContext;
  writeContext: TTenantWriteContext;
};

export type TGeneratePostSkimResult =
  | { isGenerated: true; count: number }
  | ({ isGenerated: false } & TAssistanceRefusal);

const SAVE_FAILED_MESSAGE = 'Failed to save the skim draft.';

const refuse = (
  message: string,
  status: THttpStatus,
): TGeneratePostSkimResult => ({
  isGenerated: false,
  message,
  status,
  isAssistanceOff: false,
});

export const generatePostSkim = async ({
  postId,
  apiKey,
  readTenant,
  writeContext,
}: TGeneratePostSkimInput): Promise<TGeneratePostSkimResult> => {
  const { tenantId } = writeContext;
  const modeRefusal =
    tenantId && (await refuseUnlessAssistanceOn(tenantId, postId));
  if (modeRefusal) return { isGenerated: false, ...modeRefusal };

  const gate = await gateSkimWrite(postId, writeContext);
  if (!gate.isAllowed) {
    return { isGenerated: false, isAssistanceOff: false, ...gate.refusal };
  }
  const { tenant: writeTenant, claim } = gate;

  const bodyResult = await service.editorial.skim.v1.getPublishedPostBody(
    postId,
    readTenant,
  );
  if (!bodyResult.ok) {
    logger.error(GENERATE_SKIM_LOG.POST_BODY_FETCH_FAILED, {
      tenantId,
      postId,
      error: bodyResult.error,
    });
    await releaseSkimGeneration(claim, postId);
    return refuse(
      'Failed to read the published post.',
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    );
  }

  const draft = await draftSummary(bodyResult.data, apiKey, {
    tenantId,
    postId,
  });
  if (!draft.ok) {
    await releaseSkimGeneration(claim, postId);
    return refuse(draft.error, HTTP_STATUS.UNPROCESSABLE_ENTITY);
  }
  const summary = draft.data;

  let resolvedWriteTenant: TTenantContentContext;
  try {
    resolvedWriteTenant = writeTenant ?? getPlatformSanityWriteContext();
  } catch (error) {
    logger.error(GENERATE_SKIM_LOG.WRITE_CLIENT_UNCONFIGURED, {
      tenantId,
      postId,
      error,
    });
    return refuse(SAVE_FAILED_MESSAGE, HTTP_STATUS.SERVICE_UNAVAILABLE);
  }

  const saveResult = await saveSummaryDraft(
    { postId, summary, model: SKIM_GENERATION_MODEL },
    resolvedWriteTenant,
  );
  if (!saveResult.ok) {
    logger.error(GENERATE_SKIM_LOG.DRAFT_SAVE_FAILED, {
      tenantId,
      postId,
      error: saveResult.error,
    });
    return refuse(SAVE_FAILED_MESSAGE, HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }

  return { isGenerated: true, count: summary.length };
};
