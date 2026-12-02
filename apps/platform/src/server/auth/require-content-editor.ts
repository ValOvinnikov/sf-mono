import 'server-only';

import { canEditContent } from '@platform/utils/can-edit-content/can-edit-content';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import {
  findTenantMembership,
  requireTenantMembership,
  type TTenantMembershipContext,
} from './require-tenant-membership';
import { resolveDashboardTenant } from './resolve-dashboard-tenant';

const isContentEditor = ({ tenant, membership }: TTenantMembershipContext) =>
  canEditContent(tenant.contentSource, membership.role);

const admitContentEditor = <T extends TTenantMembershipContext>(
  context: T,
): T => (isContentEditor(context) ? context : notFound());

export const findContentEditor = async (
  tenantId: string,
): Promise<TMaybeUndefined<TTenantMembershipContext>> => {
  const context = await findTenantMembership(tenantId);

  return context && isContentEditor(context) ? context : undefined;
};

export const requireContentEditor = cache(
  async (tenantId: string): Promise<TTenantMembershipContext> =>
    admitContentEditor(await requireTenantMembership(tenantId)),
);

export const requireDashboardContentEditor =
  async (): Promise<TTenantMembershipContext> =>
    admitContentEditor(await resolveDashboardTenant());
