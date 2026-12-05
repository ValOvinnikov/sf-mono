import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import type { TPublishContentRefusal } from '@platform/server/content/publish-content-result';
import {
  canTakeContentAction,
  type TContentViewer,
} from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

import type { TPublishDocumentSet } from './publish-set-types';

type TPublishTarget = { tenantId: string; documentId: string };

export const publishRefusal =
  (target: TPublishTarget) => (reason: TPublishContentRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, { ...target, reason });
    return refusedOutcome(reason);
  };

export const catchPublishFailure = async <TResult>(
  target: TPublishTarget,
  run: () => Promise<TResult>,
) => {
  try {
    return await run();
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
      ...target,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};

export const isPublishSetPermitted = (
  viewer: TContentViewer,
  { root, members }: TPublishDocumentSet,
) =>
  [root, ...members].every(({ document }) =>
    canTakeContentAction(viewer, document._type, CONTENT_ACTION.PUBLISH),
  );
