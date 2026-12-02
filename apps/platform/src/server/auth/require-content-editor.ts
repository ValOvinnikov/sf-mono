import 'server-only';

import { canEditContent } from '@platform/utils/can-edit-content/can-edit-content';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import {
  requireTenantMembership,
  type TTenantMembershipContext,
} from './require-tenant-membership';
import { resolveDashboardTenant } from './resolve-dashboard-tenant';

const admitContentEditor = <T extends TTenantMembershipContext>(
  context: T,
): T => {
  const { tenant, membership } = context;

  if (!canEditContent(tenant.contentSource, membership.role)) {
    notFound();
  }

  return context;
};

export const requireContentEditor = cache(
  async (tenantId: string): Promise<TTenantMembershipContext> =>
    admitContentEditor(await requireTenantMembership(tenantId)),
);

export const requireDashboardContentEditor =
  async (): Promise<TTenantMembershipContext> =>
    admitContentEditor(await resolveDashboardTenant());
