import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import type { TPublishContentRefusal } from '@platform/server/content/publish-content-result';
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
  type TPublishSetTarget,
} from './load-page-publish-set';
import {
  publishDocumentSet,
  type TPublishSetCheck,
} from './publish-document-set';
import type { TPublishSetInput, TPublishSetResult } from './publish-set-types';

type TPagePublishRun = TPagePublishSet & {
  tenant: TTenantMembershipContext['tenant'];
  userId: string;
  input: TPublishSetInput;
};

export const runPagePublishSet = async (
  { tenantId, section, documentId }: TPublishSetTarget,
  input: TPublishSetInput,
  run: (loaded: TPagePublishRun) => Promise<TPublishSetResult>,
): Promise<TPublishSetResult> => {
  const refuse = (reason: TPublishContentRefusal) => {
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REFUSED, {
      tenantId,
      documentId,
      reason,
    });
    return refusedOutcome(reason);
  };
  const access = await admitPagePublish(tenantId, section, input);
  if (!access.isAdmitted) return refuse(access.reason);

  const {
    context: membershipContext,
    section: admittedSection,
    input: admitted,
  } = access;
  const { tenant, membership, viewer } = membershipContext;
  try {
    const loaded = await loadPagePublishSet(
      membershipContext,
      admittedSection,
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

export const publishSetCheckedBy = (
  target: TPublishSetTarget,
  input: TPublishSetInput,
  sharedCheck: (tenant: TPagePublishRun['tenant']) => TPublishSetCheck,
): Promise<TPublishSetResult> =>
  runPagePublishSet(
    target,
    input,
    async ({ tenant, userId, input: admitted, context, set }) =>
      publishDocumentSet({
        tenantId: tenant.id,
        userId,
        set,
        context,
        checks: admitted.isEverywhere ? [] : [sharedCheck(tenant)],
      }),
  );
