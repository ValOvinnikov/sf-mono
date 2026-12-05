import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';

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
import {
  catchPublishFailure,
  isPublishSetPermitted,
  publishRefusal,
} from './publish-set-shell';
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
  const refuse = publishRefusal({ tenantId, documentId });
  const access = await admitPagePublish(tenantId, section, input);
  if (!access.isAdmitted) return refuse(access.reason);

  const {
    context: membershipContext,
    section: admittedSection,
    input: admitted,
  } = access;
  const { tenant, membership, viewer } = membershipContext;
  return catchPublishFailure({ tenantId: tenant.id, documentId }, async () => {
    const loaded = await loadPagePublishSet(
      membershipContext,
      admittedSection,
      documentId,
      admitted,
    );
    if (!loaded) return refuse(CONTENT_PUBLISH_REFUSAL.NOT_FOUND);
    if (!isPublishSetPermitted(viewer, loaded.set)) {
      return refuse(CONTENT_PUBLISH_REFUSAL.OWNER_ONLY);
    }

    return run({
      ...loaded,
      tenant,
      userId: membership.userId,
      input: admitted,
    });
  });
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
