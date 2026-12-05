import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import type {
  TPublishCheckFailure,
  TPublishInvalid,
} from '@platform/server/content/publish-content-result';
import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

import {
  publishProblems,
  type TPublishCheckedDocument,
  type TPublishCheckScope,
} from './publish-problems';

const PUBLISH_CHECK_FAILURE: TPublishCheckFailure = {
  outcome: ACTION_OUTCOME.SERVER_ERROR,
  hasCheckFailed: true,
};

export const runPublishChecks = async (
  scope: TPublishCheckScope,
  documents: readonly TPublishCheckedDocument[],
): Promise<
  TResult<TContentProblem[], TPublishInvalid | TPublishCheckFailure>
> => {
  try {
    const problems = (
      await Promise.all(
        documents.map((document) => publishProblems(scope, document)),
      )
    ).flat();

    return problems.some(isErrorProblem)
      ? errorResult({ outcome: ACTION_OUTCOME.INVALID, problems })
      : okResult(problems);
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_CHECK_FAILED, {
      tenantId: scope.tenantId,
      documentId: scope.documentId,
      ...toLoggableError(error),
    });
    return errorResult(PUBLISH_CHECK_FAILURE);
  }
};
