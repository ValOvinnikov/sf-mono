import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { WRITING_CHECK_LOG } from '@web/constants/writing-check';
import { refuseUnlessAssistanceOn } from '@web/server/ai-suggestion/refuse-unless-assistance-on/refuse-unless-assistance-on';
import {
  gateSkimWrite,
  releaseSkimGeneration,
  type TSkimRefusal,
} from '@web/server/skim/skim-write-gate/skim-write-gate';
import type { TTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import {
  countWritingCheckAssists,
  readWritingParagraphs,
  type TWritingSource,
} from '@web/server/writing-check/read-writing-paragraphs/read-writing-paragraphs';
import { toLocatedFixes } from '@web/server/writing-check/to-located-fixes/to-located-fixes';
import {
  type TWritingFix,
  writeWritingFixes,
} from '@web/server/writing-check/write-writing-fixes/write-writing-fixes';
import type { TWritingCheckRequest } from '@web/server/writing-check/writing-check-request/writing-check-request';
import { logger } from '@web/utils/logger/logger';

export type TCheckPostWritingResult =
  | { isChecked: true; fixes: TWritingFix[] }
  | ({ isChecked: false } & TSkimRefusal);

const readSource = async (
  request: TWritingCheckRequest,
): Promise<TResult<TWritingSource, TSkimRefusal>> => {
  const { tenantId, postId } = request;
  try {
    const source = await readWritingParagraphs(request);
    if (source) return okResult(source);
    return errorResult({
      message: 'The post was not found.',
      status: HTTP_STATUS.NOT_FOUND,
    });
  } catch (error) {
    logger.error(WRITING_CHECK_LOG.SOURCE_READ_FAILED, {
      tenantId,
      postId,
      error,
    });
    return errorResult({
      message: 'Failed to read the post.',
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
};

const writeFixes = async (
  { tenantId, postId, editorLanguage }: TWritingCheckRequest,
  source: TWritingSource,
  apiKey: string,
): Promise<TMaybeUndefined<TWritingFix[]>> => {
  try {
    return await writeWritingFixes(source, editorLanguage, apiKey);
  } catch (error) {
    logger.warn(WRITING_CHECK_LOG.CHECK_FAILED, { tenantId, postId, error });
    return undefined;
  }
};

export const checkPostWriting = async (
  request: TWritingCheckRequest,
  apiKey: string,
  writeContext: TTenantWriteContext,
): Promise<TCheckPostWritingResult> => {
  const { tenantId, postId } = request;
  const modeRefusal = await refuseUnlessAssistanceOn(tenantId, postId);
  if (modeRefusal) return { isChecked: false, ...modeRefusal };

  const read = await readSource(request);
  if (!read.ok) return { isChecked: false, ...read.error };
  const { data: source } = read;

  const assists = countWritingCheckAssists(source.paragraphs);
  if (!assists) return { isChecked: true, fixes: [] };

  const gate = await gateSkimWrite(postId, writeContext, assists);
  if (!gate.isAllowed) return { isChecked: false, ...gate.refusal };

  const fixes = await writeFixes(request, source, apiKey);
  if (!fixes) {
    await releaseSkimGeneration(gate.claim, postId);
    return {
      isChecked: false,
      message: 'Failed to check the writing.',
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
    };
  }

  return { isChecked: true, fixes: toLocatedFixes(fixes, source.paragraphs) };
};
