import 'server-only';

import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { findAuthorField } from '@platform/utils/author-field/author-field';
import { toReferenceValue } from '@platform/utils/reference-value/reference-value';
import type { TContentValue } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

export const memberAuthorFields = async (
  { tenant, membership, viewer }: TTenantMembershipContext,
  typeName: string,
): Promise<Record<string, TContentValue>> => {
  const field = findAuthorField(typeName);
  if (!field?.name || viewer.isOperator) return {};

  const personId = await queries.memberships.getMemberAuthorPersonId(
    tenant.id,
    membership.userId,
  );

  return personId ? { [field.name]: toReferenceValue(personId, field) } : {};
};
