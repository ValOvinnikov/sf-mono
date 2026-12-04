import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';

import {
  admitPagePublish,
  loadPagePublishSet,
  type TPagePublishSet,
} from './load-page-publish-set';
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
  {
    tenantId,
    section,
    documentId,
  }: { tenantId: string; section: string; documentId: string },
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
