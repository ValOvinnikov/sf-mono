import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export type TPersonLink = {
  linkedPersonId: TMaybeUndefined<string>;
};

export const loadPersonLink = async (
  { tenant, membership, viewer }: TTenantMembershipContext,
  { section }: TContentListTarget,
): Promise<TMaybeUndefined<TPersonLink>> => {
  if (
    viewer.isOperator ||
    tenant.isArchived ||
    section !== CONTENT_SECTION.PEOPLE
  ) {
    return undefined;
  }

  const linkedPersonId = await queries.memberships.getMemberAuthorPersonId(
    tenant.id,
    membership.userId,
  );

  return { linkedPersonId };
};
