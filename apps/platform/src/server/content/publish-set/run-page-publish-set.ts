import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

import {
  admitPagePublish,
  loadPagePublishSet,
  type TPagePublishSet,
} from './load-page-publish-set';
import type { TPublishSetInput, TPublishSetResult } from './publish-set-types';

type TPagePublishRefusal =
  | typeof CONTENT_PUBLISH_REFUSAL.NOT_FOUND
  | typeof CONTENT_PUBLISH_REFUSAL.OWNER_ONLY;

type TPagePublishRun = TPagePublishSet & {
  tenant: TTenantMembershipContext['tenant'];
  userId: string;
  input: TPublishSetInput;
};

export const runPagePublishSet = async (
  { tenantId, documentId }: { tenantId: string; documentId: string },
  input: TPublishSetInput,
  run: (loaded: TPagePublishRun) => Promise<TPublishSetResult>,
): Promise<TPublishSetResult> => {
  const access = await admitPagePublish(tenantId, input);
  if (!access.isAdmitted) return access.refusal;

  const { context: membershipContext, input: admitted } = access;
  const { tenant, membership, viewer } = membershipContext;
  const refuse = (reason: TPagePublishRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, {
      tenantId: tenant.id,
      documentId,
      reason,
    });
    return refusedOutcome(reason);
  };
  try {
    const loaded = await loadPagePublishSet(
      membershipContext,
      documentId,
      admitted,
    );
    if (!loaded) return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    const { root, members } = loaded.set;
    const isPermitted = [root, ...members].every(({ document }) =>
      canTakeContentAction(viewer, document._type, CONTENT_ACTION.PUBLISH),
    );
    if (!isPermitted) return refuse(CONTENT_PUBLISH_REFUSAL.OWNER_ONLY);

    return await run({
      ...loaded,
      tenant,
      userId: membership.userId,
      input: admitted,
    });
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
